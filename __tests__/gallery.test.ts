import { mediaReference, MediaReference } from '../src/gallery/domain';
import {
  GalleryAdapter,
  GalleryService,
  Preview,
} from '../src/gallery/gallery';
import { createRecipe, emptySettings } from '../src/recipes/domain';
import { RecipeStorage, RecipeStore } from '../src/storage/recipeStore';

class MemoryStorage implements RecipeStorage {
  value: string | null = null;
  fail = false;
  async load() {
    return this.value;
  }
  async compareAndSwap(expected: string | null, document: string) {
    if (this.fail) {
      throw new Error('disk full');
    }
    if (expected !== this.value) {
      return false;
    }
    this.value = document;
    return true;
  }
}

const first = mediaReference('opaque-a');
const second = mediaReference('opaque-b');
const third = mediaReference('opaque-c');

// Both platforms expose the same limited-access contract. Asset names are
// deliberately identical and have no role in reference identity.
class LimitedFake implements GalleryAdapter {
  next: MediaReference | null = null;
  grants = new Set<MediaReference>();
  owned = new Set<MediaReference>();
  transient = new Set<MediaReference>();
  unavailable = new Map<MediaReference, 'offline' | 'missing'>();
  names = new Map([
    [first, 'same.jpg'],
    [second, 'same.jpg'],
    [third, 'other.jpg'],
  ]);
  failAcquire = false;
  async pick() {
    if (this.next) {
      this.transient.add(this.next);
    }
    return this.next;
  }
  async preview(
    reference: MediaReference,
    requireDurable = false,
  ): Promise<Preview> {
    if (requireDurable && !this.grants.has(reference)) {
      return { state: 'accessLost' };
    }
    const unavailable = this.unavailable.get(reference);
    if (unavailable) {
      return { state: unavailable };
    }
    return this.grants.has(reference) || this.transient.has(reference)
      ? { state: 'available', uri: 'preview:' + reference }
      : { state: 'accessLost' };
  }
  async acquire(reference: MediaReference) {
    if (
      this.failAcquire ||
      !this.transient.has(reference) ||
      this.unavailable.has(reference)
    ) {
      throw new Error('no durable access');
    }
    if (!this.grants.has(reference)) {
      this.owned.add(reference);
    }
    this.grants.add(reference);
  }
  async release(reference: MediaReference) {
    if (this.owned.delete(reference)) {
      this.grants.delete(reference);
    }
  }
  async ownedGrants() {
    return Array.from(this.owned);
  }
  restart() {
    this.transient.clear();
  }
  revoke(reference: MediaReference) {
    this.grants.delete(reference);
    this.transient.delete(reference);
  }
}

class AndroidPickerFake extends LimitedFake {}
class IosLimitedPickerFake extends LimitedFake {}

describe.each([
  ['Android', AndroidPickerFake],
  ['iOS limited access', IosLimitedPickerFake],
] as const)('%s gallery contract', (_platform, Adapter) => {
  async function setup() {
    const storage = new MemoryStorage();
    const adapter = new Adapter();
    const store = new RecipeStore(storage);
    await store.load();
    await store.append(
      createRecipe(
        { name: 'Walk', settings: emptySettings(), notes: '' },
        'recipe',
        'v1',
        '2026-09-18T12:00:00Z',
      ),
    );
    let id = 0;
    const newId = async () => 'example-' + ++id;
    const gallery = new GalleryService(store, adapter, newId);
    const select = async (reference: MediaReference) => {
      adapter.next = reference;
      const selection = await gallery.select();
      if (!selection) {
        throw new Error('expected selection');
      }
      return selection;
    };
    return { storage, adapter, store, gallery, select, newId };
  }
  const input = { revisionId: 'v1', light: 'Shade', note: 'Walk' };

  test('cancel and preview do not acquire or write', async () => {
    const { storage, adapter, gallery, select } = await setup();
    const before = storage.value;
    expect(await gallery.select()).toBeNull();
    expect((await select(first)).uri).toBe('preview:' + first);
    expect(adapter.grants.size).toBe(0);
    expect(storage.value).toBe(before);
  });

  test('a stalled preview times out without acquiring or changing metadata', async () => {
    const { storage, adapter, select } = await setup();
    const before = storage.value;
    jest.useFakeTimers();
    try {
      adapter.preview = () => new Promise<Preview>(() => {});
      const rejected = select(first).then(
        () => {
          throw new Error('Expected preview to time out');
        },
        error => {
          expect(error.message).toContain('unavailable');
        },
      );
      await jest.advanceTimersByTimeAsync(10_000);
      await rejected;
      expect(adapter.grants.size).toBe(0);
      expect(storage.value).toBe(before);
    } finally {
      jest.useRealTimers();
    }
  });

  test('deduplicates reference and revision, distinguishes same names and attributes later', async () => {
    const { storage, adapter, store, gallery, select } = await setup();
    const a = await gallery.add(await select(first), input);
    expect(await gallery.add(await select(first), input)).toEqual(a);
    expect(adapter.names.get(first)).toBe(adapter.names.get(second));
    const b = await gallery.add(await select(second), {
      ...input,
      revisionId: null,
    });
    const other = await gallery.add(await select(first), {
      ...input,
      revisionId: null,
    });
    await expect(gallery.attribute(other.id, input)).rejects.toThrow(
      'already linked',
    );
    await gallery.attribute(b.id, input);
    expect(store.examples).toHaveLength(3);
    expect(JSON.parse(storage.value!).schemaVersion).toBe(2);
    adapter.restart();
    const restarted = new RecipeStore(storage);
    await restarted.load();
    expect(restarted.revisions.map(item => item.id)).toEqual(['v1']);
    expect(restarted.examples.find(item => item.id === b.id)?.revisionId).toBe(
      'v1',
    );
    expect((await gallery.preview(first)).state).toBe('available');
  });

  test('revocation retains notes and explicit relink releases only the last old reference', async () => {
    const { adapter, store, gallery, select } = await setup();
    const a = await gallery.add(await select(first), input);
    const b = await gallery.add(await select(first), {
      ...input,
      revisionId: null,
    });
    adapter.restart();
    adapter.revoke(first);
    expect(await gallery.preview(first)).toEqual({ state: 'accessLost' });
    expect(store.examples[0].note).toBe('Walk');
    const candidate = await select(second);
    expect(store.examples[0].reference).toBe(first);
    await gallery.relink(a.id, candidate);
    expect(store.examples[0].reference).toBe(second);
    expect(adapter.owned.has(first)).toBe(true);
    await gallery.unlink(b.id);
    expect(adapter.owned.has(first)).toBe(false);
    await gallery.unlink(a.id);
    expect(adapter.owned.has(second)).toBe(false);
    expect(store.revisions).toHaveLength(1);
  });

  test('failed saves and failed acquisition leave links intact and clean unused grants', async () => {
    const { storage, adapter, store, gallery, select } = await setup();
    const a = await gallery.add(await select(first), input);
    const before = storage.value;
    const replacement = await select(second);
    storage.fail = true;
    await expect(gallery.relink(a.id, replacement)).rejects.toThrow(
      'disk full',
    );
    expect(storage.value).toBe(before);
    expect(store.examples[0].reference).toBe(first);
    expect(adapter.grants.has(first)).toBe(true);
    expect(adapter.grants.has(second)).toBe(false);
    await expect(gallery.add(await select(third), input)).rejects.toThrow(
      'disk full',
    );
    expect(adapter.grants.has(third)).toBe(false);
    storage.fail = false;
    adapter.failAcquire = true;
    await expect(gallery.relink(a.id, replacement)).rejects.toThrow('durable');
    expect(storage.value).toBe(before);
  });

  test('restart reconciles only owned unused grants and never guesses missing media', async () => {
    const { storage, adapter, gallery, select, newId } = await setup();
    await gallery.add(await select(first), input);
    await select(second);
    await adapter.acquire(second); // Simulate a crash before the metadata CAS.
    adapter.grants.add(third); // Another consumer's grant is not ours to release.
    adapter.restart();
    adapter.unavailable.set(first, 'offline');
    const restarted = new RecipeStore(storage);
    const service = new GalleryService(restarted, adapter, newId);
    await restarted.load();
    await service.reconcile();
    expect(adapter.grants.has(first)).toBe(true);
    expect(adapter.grants.has(second)).toBe(false);
    expect(adapter.grants.has(third)).toBe(true);
    expect(await service.preview(first)).toEqual({ state: 'offline' });
    adapter.unavailable.set(first, 'missing');
    expect(await service.preview(first)).toEqual({ state: 'missing' });
    expect(restarted.examples).toHaveLength(1);
  });

  test('unreadable metadata prevents orphan cleanup', async () => {
    const { storage, adapter, gallery, select } = await setup();
    await select(first);
    await adapter.acquire(first);
    storage.value = '{';
    await expect(gallery.reconcile()).rejects.toThrow();
    expect(adapter.grants.has(first)).toBe(true);
  });

  test('duplicate selection restores a revoked durable grant before returning', async () => {
    const { adapter, gallery, select, storage } = await setup();
    const original = await gallery.add(await select(first), input);
    const document = storage.value;
    adapter.revoke(first);
    const candidate = await select(first);
    expect(await gallery.preview(first)).toEqual({ state: 'accessLost' });
    adapter.failAcquire = true;
    await expect(gallery.add(candidate, input)).rejects.toThrow('durable');
    expect(adapter.grants.has(first)).toBe(false);
    adapter.failAcquire = false;
    expect(await gallery.add(candidate, input)).toEqual(original);
    expect(adapter.grants.has(first)).toBe(true);
    expect(storage.value).toBe(document);
  });

  test('another service cannot reconcile an in-flight acquisition before its CAS', async () => {
    const { adapter, gallery, select, storage, newId } = await setup();
    const otherStore = new RecipeStore(storage);
    await otherStore.load();
    const other = new GalleryService(otherStore, adapter, newId);
    let acquired!: () => void;
    let resume!: () => void;
    const acquiredSignal = new Promise<void>(resolve => {
      acquired = resolve;
    });
    const gate = new Promise<void>(resolve => {
      resume = resolve;
    });
    const acquire = adapter.acquire.bind(adapter);
    adapter.acquire = async reference => {
      await acquire(reference);
      acquired();
      await gate;
    };
    const owned = jest.spyOn(adapter, 'ownedGrants');
    const adding = gallery.add(await select(first), input);
    await acquiredSignal;
    const reconciling = other.reconcile();
    await Promise.resolve();
    expect(owned).not.toHaveBeenCalled();
    resume();
    await adding;
    await reconciling;
    expect(adapter.grants.has(first)).toBe(true);
    expect(otherStore.examples).toHaveLength(1);
  });
});
