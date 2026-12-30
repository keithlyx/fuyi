import { RecipeStore } from '../storage/recipeStore';
import { GalleryExample, MediaReference } from './domain';

export type MediaState = 'available' | 'offline' | 'accessLost' | 'missing';
export type Preview =
  | {
      readonly state: 'available';
      readonly uri: string;
      readonly native?: boolean;
    }
  | { readonly state: Exclude<MediaState, 'available'> };

// The platform owns reference interpretation and durable access. No file URLs
// or original image bytes cross this boundary.
export interface GalleryAdapter {
  pick(): Promise<MediaReference | null>;
  preview(
    reference: MediaReference,
    requireDurable?: boolean,
  ): Promise<Preview>;
  acquire(reference: MediaReference): Promise<void>;
  release(reference: MediaReference): Promise<void>;
  ownedGrants(): Promise<readonly MediaReference[]>;
  // Native views can read directly and cancel when unmounted.
  displaySource?(reference: MediaReference): Preview;
}

export interface ExampleInput {
  revisionId: string | null;
  light: string;
  note: string;
}

export interface Candidate {
  readonly reference: MediaReference;
  readonly uri: string;
  readonly native?: boolean;
}

// Grants and the metadata document are shared across service instances in
// this JS runtime. Hold this queue through acquisition, CAS and cleanup.
let pendingGalleryOperation: Promise<unknown> = Promise.resolve();
const PREVIEW_DEADLINE_MS = 10_000;

export class GalleryService {
  constructor(
    private readonly store: RecipeStore,
    private readonly adapter: GalleryAdapter,
    private readonly newId: () => Promise<string>,
  ) {}

  private serial<T>(operation: () => Promise<T>): Promise<T> {
    const result = pendingGalleryOperation.then(operation);
    pendingGalleryOperation = result.catch(() => undefined);
    return result;
  }

  async select(): Promise<Candidate | null> {
    const reference = await this.pickReference();
    if (reference === null) {
      return null;
    }
    return this.prepare(reference);
  }

  pickReference(): Promise<MediaReference | null> {
    return this.adapter.pick();
  }

  async prepare(reference: MediaReference): Promise<Candidate> {
    const preview = await this.boundedPreview(reference, false);
    if (preview.state !== 'available') {
      throw new Error('The selected JPEG is unavailable. Select it again.');
    }
    return { reference, uri: preview.uri, native: preview.native };
  }

  preview(reference: MediaReference): Promise<Preview> {
    return this.boundedPreview(reference, true);
  }

  displayPreview(reference: MediaReference): Promise<Preview> {
    return this.adapter.displaySource
      ? Promise.resolve(this.adapter.displaySource(reference))
      : this.preview(reference);
  }

  private async boundedPreview(
    reference: MediaReference,
    durable: boolean,
  ): Promise<Preview> {
    // Native readers also cancel at their own deadline. This fallback keeps a
    // broken adapter from leaving the UI waiting indefinitely.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        this.adapter.preview(reference, durable),
        new Promise<Preview>(resolve => {
          timer = setTimeout(
            () => resolve({ state: 'offline' }),
            PREVIEW_DEADLINE_MS,
          );
        }),
      ]);
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  }

  // Consult the durable document before releasing anything. If it cannot be
  // read, retain the grant for a later reconciliation.
  private async releaseUnused(reference: MediaReference): Promise<void> {
    try {
      await this.store.load();
      if (!this.store.examples.some(item => item.reference === reference)) {
        await this.adapter.release(reference);
      }
    } catch {
      // Best effort. Reconciliation retries without risking a live grant.
    }
  }

  reconcile(): Promise<void> {
    return this.serial(async () => {
      const owned = await this.adapter.ownedGrants();
      if (owned.length === 0) {
        return;
      }
      await this.store.load();
      const used = new Set(this.store.examples.map(item => item.reference));
      for (const reference of owned) {
        if (!used.has(reference)) {
          await this.adapter.release(reference);
        }
      }
    });
  }

  add(candidate: Candidate, input: ExampleInput): Promise<GalleryExample> {
    return this.serial(async () => {
      await this.store.load();
      const existing = this.store.examples.find(
        item =>
          item.reference === candidate.reference &&
          item.revisionId === input.revisionId,
      );
      if (existing) {
        await this.adapter.acquire(candidate.reference);
        return existing;
      }
      const id = await this.newId();
      try {
        await this.adapter.acquire(candidate.reference);
        const examples = await this.store.changeExamples(current => [
          ...current,
          {
            id,
            reference: candidate.reference,
            revisionId: input.revisionId,
            light: input.light.trim(),
            note: input.note.trim(),
          },
        ]);
        return examples.find(item => item.id === id)!;
      } catch (error) {
        await this.releaseUnused(candidate.reference);
        throw error;
      }
    });
  }

  attribute(id: string, input: ExampleInput): Promise<GalleryExample> {
    return this.serial(async () => {
      await this.store.load();
      const examples = await this.store.changeExamples(current => {
        const target = current.find(item => item.id === id);
        if (!target) {
          throw new Error('Example not found');
        }
        if (
          current.some(
            item =>
              item.id !== id &&
              item.reference === target.reference &&
              item.revisionId === input.revisionId,
          )
        ) {
          throw new Error('This photo and revision are already linked.');
        }
        return current.map(item =>
          item.id === id
            ? {
                ...item,
                revisionId: input.revisionId,
                light: input.light.trim(),
                note: input.note.trim(),
              }
            : item,
        );
      });
      return examples.find(item => item.id === id)!;
    });
  }

  relink(id: string, candidate: Candidate): Promise<GalleryExample> {
    return this.serial(async () => {
      await this.store.load();
      const target = this.store.examples.find(item => item.id === id);
      if (!target) {
        throw new Error('Example not found');
      }
      try {
        await this.adapter.acquire(candidate.reference);
        const examples = await this.store.changeExamples(current => {
          const latest = current.find(item => item.id === id);
          if (
            !latest ||
            current.some(
              item =>
                item.id !== id &&
                item.reference === candidate.reference &&
                item.revisionId === latest.revisionId,
            )
          ) {
            throw new Error('This photo and revision are already linked.');
          }
          return current.map(item =>
            item.id === id ? { ...item, reference: candidate.reference } : item,
          );
        });
        if (target.reference !== candidate.reference) {
          await this.releaseUnused(target.reference);
        }
        return examples.find(item => item.id === id)!;
      } catch (error) {
        await this.releaseUnused(candidate.reference);
        throw error;
      }
    });
  }

  unlink(id: string): Promise<void> {
    return this.serial(async () => {
      await this.store.load();
      const target = this.store.examples.find(item => item.id === id);
      if (!target) {
        throw new Error('Example not found');
      }
      await this.store.changeExamples(current =>
        current.filter(item => item.id !== id),
      );
      await this.releaseUnused(target.reference);
    });
  }
}
