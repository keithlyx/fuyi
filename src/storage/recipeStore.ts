import {
  migrateLegacyRecipe,
  parseRevision,
  RecipeRevision,
  validateHistory,
} from '../recipes/domain';
import { parseSafeNumber } from '../recipes/safeNumber';
import {
  GalleryExample,
  parseExample,
  validateExamples,
} from '../gallery/domain';
import { LightPreference, lightKey, parsePreference } from '../compare/domain';

// Compare and replacement must occur in one native critical section.
export interface RecipeStorage {
  load(): Promise<string | null>;
  compareAndSwap(expected: string | null, document: string): Promise<boolean>;
}

export class RecipeConflictError extends Error {
  constructor() {
    super('Recipes changed elsewhere. Reload before saving.');
  }
}

function encode(
  revisions: readonly RecipeRevision[],
  examples: readonly GalleryExample[],
  galleryVersion: boolean,
  preferences: readonly LightPreference[] = [],
): string {
  const document = JSON.stringify(
    preferences.length
      ? { schemaVersion: 3, revisions, examples, preferences }
      : galleryVersion
      ? { schemaVersion: 2, revisions, examples }
      : { schemaVersion: 1, revisions },
  );
  validateJsonNumbers(document);
  return document;
}

function validateJsonNumbers(document: string): void {
  // JSON.parse has already checked syntax. Skip complete quoted strings.
  const tokens =
    document.match(
      /"(?:\\.|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/g,
    ) ?? [];
  for (const token of tokens) {
    if (token.startsWith('"')) {
      continue;
    }
    parseSafeNumber(token);
  }
}

function decode(document: string): {
  revisions: readonly RecipeRevision[];
  examples: readonly GalleryExample[];
  preferences: readonly LightPreference[];
  galleryVersion: boolean;
  migrated: boolean;
} {
  const data: unknown = JSON.parse(document);
  validateJsonNumbers(document);
  if (!data || typeof data !== 'object' || !('schemaVersion' in data)) {
    throw new Error('Invalid recipe document');
  }
  const allowed =
    data.schemaVersion === 0
      ? ['schemaVersion', 'recipes']
      : data.schemaVersion === 3
      ? ['schemaVersion', 'revisions', 'examples', 'preferences']
      : data.schemaVersion === 2
      ? ['schemaVersion', 'revisions', 'examples']
      : ['schemaVersion', 'revisions'];
  if (Object.keys(data).some(key => !allowed.includes(key))) {
    throw new Error('Unrecognized recipe document metadata');
  }
  let revisions: RecipeRevision[];
  if (
    data.schemaVersion === 0 &&
    'recipes' in data &&
    Array.isArray(data.recipes)
  ) {
    revisions = data.recipes.map(migrateLegacyRecipe);
  } else if (
    (data.schemaVersion === 1 ||
      data.schemaVersion === 2 ||
      data.schemaVersion === 3) &&
    'revisions' in data &&
    Array.isArray(data.revisions)
  ) {
    revisions = data.revisions.map(parseRevision);
  } else {
    throw new Error('Unsupported or invalid recipe schema');
  }
  validateHistory(revisions);
  let examples: GalleryExample[] = [];
  if (data.schemaVersion === 2 || data.schemaVersion === 3) {
    if (!('examples' in data) || !Array.isArray(data.examples)) {
      throw new Error('Invalid gallery metadata');
    }
    examples = data.examples.map(parseExample);
    validateExamples(examples, new Set(revisions.map(item => item.id)));
  }
  let preferences: LightPreference[] = [];
  if (data.schemaVersion === 3) {
    if (!('preferences' in data) || !Array.isArray(data.preferences)) {
      throw new Error('Invalid light preferences');
    }
    preferences = data.preferences.map(parsePreference);
    const lights = new Set<string>();
    const ids = new Set(revisions.map(item => item.id));
    for (const preference of preferences) {
      const key = lightKey(preference.light);
      if (lights.has(key) || !ids.has(preference.revisionId)) {
        throw new Error('Duplicate or invalid light preference');
      }
      lights.add(key);
    }
  }
  return {
    revisions: Object.freeze(revisions),
    examples: Object.freeze(examples),
    preferences: Object.freeze(preferences),
    galleryVersion: data.schemaVersion === 2 || data.schemaVersion === 3,
    migrated: data.schemaVersion === 0,
  };
}

export class RecipeStore {
  private current: readonly RecipeRevision[] = Object.freeze([]);
  private currentExamples: readonly GalleryExample[] = Object.freeze([]);
  private currentPreferences: readonly LightPreference[] = Object.freeze([]);
  private galleryVersion = false;
  private loaded = false;
  private expected: string | null = null;
  private pending: Promise<unknown> = Promise.resolve();

  constructor(private readonly storage: RecipeStorage) {}

  get revisions(): readonly RecipeRevision[] {
    return this.current;
  }

  get examples(): readonly GalleryExample[] {
    return this.currentExamples;
  }

  get preferences(): readonly LightPreference[] {
    return this.currentPreferences;
  }

  private serial<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.pending.then(operation);
    this.pending = result.catch(() => undefined);
    return result;
  }

  load(): Promise<readonly RecipeRevision[]> {
    return this.serial(async () => {
      this.loaded = false;
      const document = await this.storage.load();
      const decoded =
        document === null
          ? {
              revisions: Object.freeze([]) as readonly RecipeRevision[],
              examples: Object.freeze([]) as readonly GalleryExample[],
              preferences: Object.freeze([]) as readonly LightPreference[],
              galleryVersion: false,
              migrated: false,
            }
          : decode(document);
      if (decoded.migrated) {
        const migrated = encode(
          decoded.revisions,
          decoded.examples,
          decoded.galleryVersion,
        );
        if (!(await this.storage.compareAndSwap(document, migrated))) {
          throw new RecipeConflictError();
        }
        this.expected = migrated;
      } else {
        this.expected = document;
      }
      this.current = decoded.revisions;
      this.currentExamples = decoded.examples;
      this.currentPreferences = decoded.preferences;
      this.galleryVersion = decoded.galleryVersion;
      this.loaded = true;
      return this.current;
    });
  }

  async append(revision: RecipeRevision): Promise<RecipeRevision> {
    const parsed = parseRevision(revision);
    return this.serial(async () => {
      if (!this.loaded) {
        throw new Error('Load recipes before saving');
      }
      const next = Object.freeze([...this.current, parsed]);
      validateHistory(next);
      const document = encode(
        next,
        this.currentExamples,
        this.galleryVersion,
        this.currentPreferences,
      );
      if (!(await this.storage.compareAndSwap(this.expected, document))) {
        this.loaded = false;
        throw new RecipeConflictError();
      }
      this.expected = document;
      this.current = next;
      return parsed;
    });
  }

  changeExamples(
    change: (
      examples: readonly GalleryExample[],
      revisions: readonly RecipeRevision[],
    ) => readonly GalleryExample[],
  ): Promise<readonly GalleryExample[]> {
    return this.serial(async () => {
      if (!this.loaded) {
        throw new Error('Load recipes before saving');
      }
      const next = Object.freeze(
        change(this.currentExamples, this.current).map(parseExample),
      );
      validateExamples(next, new Set(this.current.map(item => item.id)));
      // Correcting attribution invalidates a preference only when the old
      // light and revision no longer have another supporting link. Unlinking
      // or losing access leaves the saved revision available for reuse.
      const corrected = this.currentExamples.filter(previous => {
        const updated = next.find(item => item.id === previous.id);
        return (
          updated &&
          (updated.revisionId !== previous.revisionId ||
            lightKey(updated.light) !== lightKey(previous.light))
        );
      });
      const preferences = Object.freeze(
        this.currentPreferences.filter(preference => {
          const supports = (example: GalleryExample) =>
            example.revisionId === preference.revisionId &&
            lightKey(example.light) === lightKey(preference.light);
          return !corrected.some(supports) || next.some(supports);
        }),
      );
      const document = encode(this.current, next, true, preferences);
      if (!(await this.storage.compareAndSwap(this.expected, document))) {
        this.loaded = false;
        throw new RecipeConflictError();
      }
      this.expected = document;
      this.currentExamples = next;
      this.currentPreferences = preferences;
      this.galleryVersion = true;
      return next;
    });
  }

  prefer(light: string, revisionId: string): Promise<void> {
    return this.serial(async () => {
      if (!this.loaded) {
        throw new Error('Load recipes before saving');
      }
      const preference = parsePreference({ light: light.trim(), revisionId });
      if (
        !this.current.some(item => item.id === revisionId) ||
        !this.currentExamples.some(
          item =>
            item.revisionId === revisionId &&
            lightKey(item.light) === lightKey(light),
        )
      ) {
        throw new Error('Choose a linked revision for this light');
      }
      const next = Object.freeze([
        ...this.currentPreferences.filter(
          item => lightKey(item.light) !== lightKey(light),
        ),
        preference,
      ]);
      const document = encode(this.current, this.currentExamples, true, next);
      if (!(await this.storage.compareAndSwap(this.expected, document))) {
        this.loaded = false;
        throw new RecipeConflictError();
      }
      this.expected = document;
      this.currentPreferences = next;
      this.galleryVersion = true;
    });
  }
}
