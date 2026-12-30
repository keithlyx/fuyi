import {
  createRecipe,
  editRecipe,
  emptySettings,
  RecipeInput,
} from '../src/recipes/domain';
import { RecipeStorage, RecipeStore } from '../src/storage/recipeStore';
import { formToSettings, settingsToForm } from '../src/recipes/form';

class MemoryStorage implements RecipeStorage {
  value: string | null = null;
  fail = false;
  async load() {
    return this.value;
  }
  async compareAndSwap(expected: string | null, value: string) {
    if (this.fail) {
      throw new Error('disk full');
    }
    if (this.value !== expected) {
      return false;
    }
    this.value = value;
    return true;
  }
}

const input = (): RecipeInput => ({
  name: 'Walk',
  settings: emptySettings(),
  notes: 'Morning',
});

test('independent stores cannot overwrite each other, including during migration', async () => {
  const storage = new MemoryStorage();
  const a = new RecipeStore(storage);
  const b = new RecipeStore(storage);
  await Promise.all([a.load(), b.load()]);
  const results = await Promise.allSettled([
    a.append(createRecipe(input(), 'a', 'ra', stamp)),
    b.append(createRecipe(input(), 'b', 'rb', stamp)),
  ]);
  expect(results.map(result => result.status)).toEqual([
    'fulfilled',
    'rejected',
  ]);
  await expect(
    b.append(createRecipe(input(), 'c', 'rc', stamp)),
  ).rejects.toThrow('Load');
  await b.load();
  await b.append(createRecipe(input(), 'c', 'rc', stamp));
  expect(
    (await new RecipeStore(storage).load()).map(item => item.recipeId),
  ).toEqual(['a', 'c']);
});

test('a failed reload prevents further writes until a successful load', async () => {
  const storage = new MemoryStorage();
  const store = new RecipeStore(storage);
  await store.load();
  await store.append(createRecipe(input(), 'a', 'ra', stamp));
  storage.value = '{';
  await expect(store.load()).rejects.toThrow();
  await expect(
    store.append(createRecipe(input(), 'b', 'rb', stamp)),
  ).rejects.toThrow('Load');
  expect(storage.value).toBe('{');
});

test('unrecognized legacy metadata is rejected without migration or overwrite', async () => {
  const storage = new MemoryStorage();
  const original = JSON.stringify({
    schemaVersion: 0,
    recipes: [
      {
        id: 'a',
        name: 'A',
        createdAt: stamp,
        settings: {},
        unexpected: 'keep',
      },
    ],
  });
  storage.value = original;
  await expect(new RecipeStore(storage).load()).rejects.toThrow();
  expect(storage.value).toBe(original);
});

test('concurrent migrations cannot overwrite a newer document', async () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({ schemaVersion: 0, recipes: [] });
  const results = await Promise.allSettled([
    new RecipeStore(storage).load(),
    new RecipeStore(storage).load(),
  ]);
  expect(results.map(result => result.status)).toEqual([
    'fulfilled',
    'rejected',
  ]);
  expect(JSON.parse(storage.value!).schemaVersion).toBe(1);
});
const stamp = '2026-09-18T12:00:00.000Z';

test('save, edit one field and restart preserves both immutable revisions', async () => {
  const storage = new MemoryStorage();
  const store = new RecipeStore(storage);
  await store.load();
  const first = await store.append(
    createRecipe(input(), 'recipe-1', 'rev-1', stamp),
  );
  const next = editRecipe(
    first,
    {
      ...input(),
      settings: {
        ...first.settings,
        simulation: { kind: 'known', value: 'Velvia' },
      },
    },
    'rev-2',
    stamp,
  );
  await store.append(next);

  const restarted = new RecipeStore(storage);
  const revisions = await restarted.load();
  expect(revisions).toEqual([first, next]);
  expect(revisions[0].settings.simulation).toEqual({ kind: 'unknown' });
  expect(revisions[1].parentId).toBe('rev-1');
  expect(revisions[1].recipeId).toBe('recipe-1');
  expect(Object.isFrozen(revisions[0].settings.simulation)).toBe(true);
});

test('failed save leaves the previous version intact and can be retried', async () => {
  const storage = new MemoryStorage();
  const store = new RecipeStore(storage);
  await store.load();
  const first = await store.append(
    createRecipe(input(), 'recipe-1', 'rev-1', stamp),
  );
  const next = editRecipe(
    first,
    { ...input(), notes: 'Evening' },
    'rev-2',
    stamp,
  );
  storage.fail = true;
  await expect(store.append(next)).rejects.toThrow('disk full');
  expect(store.revisions).toEqual([first]);
  expect(await new RecipeStore(storage).load()).toEqual([first]);
  storage.fail = false;
  await store.append(next);
  expect(await new RecipeStore(storage).load()).toEqual([first, next]);
});

test('migrates legacy settings without losing unknown values or extra fields', async () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({
    schemaVersion: 0,
    recipes: [
      {
        id: 'legacy',
        name: 'Old',
        notes: '',
        createdAt: stamp,
        settings: {
          simulation: 'Unlisted simulation',
          whiteBalance: null,
          redShift: 2,
          futureSetting: { amount: 7 },
        },
      },
    ],
  });
  const store = new RecipeStore(storage);
  const [revision] = await store.load();
  expect(revision.id).toBe('legacy:v0');
  expect(revision.settings.simulation).toEqual({
    kind: 'unknown',
    raw: 'Unlisted simulation',
  });
  expect(revision.settings.whiteBalance).toEqual({
    kind: 'unknown',
    raw: null,
  });
  expect(revision.settings.redShift).toEqual({ kind: 'known', value: 2 });
  expect(revision.settings.extra).toEqual({ futureSetting: { amount: 7 } });
  expect(JSON.parse(storage.value!).schemaVersion).toBe(1);
  expect(await new RecipeStore(storage).load()).toEqual([revision]);
});

test('legacy unknown JSON types survive migration, form editing and restart', async () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({
    schemaVersion: 0,
    recipes: [
      {
        id: 'legacy',
        name: 'Old',
        createdAt: stamp,
        settings: {
          simulation: 12,
          whiteBalance: false,
          redShift: { a: [1, true] },
          blueShift: '12',
          clarity: null,
        },
      },
    ],
  });
  const store = new RecipeStore(storage);
  const [first] = await store.load();
  const form = settingsToForm(first.settings);
  expect(form.simulation).toBe('12');
  expect(form.whiteBalance).toBe('false');
  expect(form.redShift).toBe('{"a":[1,true]}');
  expect(form.clarity).toBe('null');
  const settings = formToSettings({ ...form, color: '2' }, first.settings);
  await store.append(
    editRecipe(
      first,
      { name: first.name, notes: 'edit', settings },
      'next',
      stamp,
    ),
  );
  const revisions = await new RecipeStore(storage).load();
  for (const revision of revisions) {
    expect(revision.settings.simulation).toEqual({ kind: 'unknown', raw: 12 });
    expect(revision.settings.whiteBalance).toEqual({
      kind: 'unknown',
      raw: false,
    });
    expect(revision.settings.redShift).toEqual({
      kind: 'unknown',
      raw: { a: [1, true] },
    });
    expect(revision.settings.blueShift).toEqual({ kind: 'unknown', raw: '12' });
    expect(revision.settings.clarity).toEqual({ kind: 'unknown', raw: null });
  }
});

test('persisted names retain whitespace during migration and later saves', async () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({
    schemaVersion: 0,
    recipes: [
      {
        id: 'legacy',
        name: '  Old name  ',
        createdAt: stamp,
        settings: {},
      },
    ],
  });
  const store = new RecipeStore(storage);
  const [first] = await store.load();
  expect(first.name).toBe('  Old name  ');
  await store.append(createRecipe(input(), 'other', 'other-rev', stamp));
  expect((await new RecipeStore(storage).load())[0].name).toBe('  Old name  ');
});

test('unsafe numeric tokens anywhere in legacy JSON never trigger a rewrite', async () => {
  const storage = new MemoryStorage();
  for (const token of [
    '9007199254740993',
    '1e400',
    '0.10000000000000001',
    '-0',
  ]) {
    const original =
      '{"schemaVersion":0,"recipes":[{"id":"legacy","name":"Old","createdAt":"' +
      stamp +
      '","settings":{"future":{"nested":[' +
      token +
      ']}}}]}';
    storage.value = original;
    await expect(new RecipeStore(storage).load()).rejects.toThrow(
      'Unsafe recipe number',
    );
    expect(storage.value).toBe(original);
  }
});

test('safe decimal numbers and numeric text migrate without false positives', async () => {
  const storage = new MemoryStorage();
  storage.value =
    '{"schemaVersion":0,"recipes":[{"id":"legacy","name":"Old 9007199254740993","createdAt":"' +
    stamp +
    '","settings":{"future":[0.1,1e-7,2.00,"9007199254740993"]}}]}';
  const [revision] = await new RecipeStore(storage).load();
  expect(revision.settings.extra.future).toEqual([
    0.1,
    1e-7,
    2,
    '9007199254740993',
  ]);
});

test('serialized writes use the load validator before CAS and remain readable', async () => {
  const storage = new MemoryStorage();
  const swap = jest.spyOn(storage, 'compareAndSwap');
  const store = new RecipeStore(storage);
  await store.load();
  const first = await store.append(createRecipe(input(), 'a', 'ra', stamp));
  const original = storage.value;
  swap.mockClear();
  const unsafe = editRecipe(
    first,
    {
      ...input(),
      settings: {
        ...first.settings,
        extra: { nested: [Number.MAX_SAFE_INTEGER + 1] },
      },
    },
    'rb',
    stamp,
  );
  await expect(store.append(unsafe)).rejects.toThrow('Unsafe recipe number');
  expect(swap).not.toHaveBeenCalled();
  expect(storage.value).toBe(original);
  const safe = editRecipe(
    first,
    {
      ...input(),
      settings: {
        ...first.settings,
        redShift: { kind: 'known', value: 0.5 },
      },
    },
    'rc',
    stamp,
  );
  await store.append(safe);
  expect(await new RecipeStore(storage).load()).toEqual([first, safe]);
});

test('numeric form input rejects precision loss before conversion', () => {
  const settings = emptySettings();
  const form = settingsToForm(settings);
  for (const value of [
    '9007199254740993',
    '0.10000000000000001',
    '1e400',
    '1e-400',
    '-0',
    '0x10',
  ]) {
    expect(() =>
      formToSettings({ ...form, redShift: value }, settings),
    ).toThrow('safe, precise');
  }
  expect(
    formToSettings({ ...form, redShift: '.5' }, settings).redShift,
  ).toEqual({ kind: 'known', value: 0.5 });
});

test('legitimate manually entered simulations survive save and restart', async () => {
  const storage = new MemoryStorage();
  const store = new RecipeStore(storage);
  await store.load();
  const original = emptySettings();
  const form = settingsToForm(original);
  for (const [index, [entered, canonical]] of [
    ['Eterna', 'Eterna'],
    ['PRO NEG. STD', 'Pro Neg. Std'],
    ['Pro Neg. Hi', 'Pro Neg. Hi'],
    ['Eterna/Cinema', 'Eterna'],
    ['Classic Neg.', 'Classic Negative'],
    ['PROVIA/Standard', 'Provia'],
    ['Velvia/Vivid', 'Velvia'],
    ['ASTIA/Soft', 'Astia'],
  ].entries()) {
    const settings = formToSettings({ ...form, simulation: entered }, original);
    expect(settings.simulation).toEqual({ kind: 'known', value: canonical });
    await store.append(
      createRecipe(
        { ...input(), settings },
        'recipe-' + index,
        'rev-' + index,
        stamp,
      ),
    );
  }
  const revisions = await new RecipeStore(storage).load();
  expect(revisions[1].settings.simulation).toEqual({
    kind: 'known',
    value: 'Pro Neg. Std',
  });
  const old = {
    ...original,
    simulation: { kind: 'unknown' as const, raw: 'Eterna' },
  };
  const upgraded = createRecipe(
    { ...input(), settings: old },
    'legacy',
    'legacy-v1',
    stamp,
  );
  expect(upgraded.settings.simulation).toEqual({
    kind: 'known',
    value: 'Eterna',
  });
  expect(
    formToSettings({ ...form, simulation: 'Unlisted' }, original).simulation,
  ).toEqual({ kind: 'unknown', raw: 'Unlisted' });
});

test('rejects corrupt and newer data without overwriting it', async () => {
  const storage = new MemoryStorage();
  for (const value of ['{', '{"schemaVersion":99,"revisions":[]}']) {
    storage.value = value;
    await expect(new RecipeStore(storage).load()).rejects.toThrow();
    expect(storage.value).toBe(value);
  }
});

test('rejects stale parents and duplicate IDs without writing', async () => {
  const storage = new MemoryStorage();
  const store = new RecipeStore(storage);
  await store.load();
  const first = await store.append(
    createRecipe(input(), 'recipe-1', 'rev-1', stamp),
  );
  const second = editRecipe(first, input(), 'rev-2', stamp);
  await store.append(second);
  await expect(
    store.append(editRecipe(first, input(), 'rev-3', stamp)),
  ).rejects.toThrow();
  await expect(store.append(second)).rejects.toThrow();
  expect(store.revisions).toEqual([first, second]);
});
