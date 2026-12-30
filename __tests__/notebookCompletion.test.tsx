import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppState, AppStateStatus, BackHandler, Image } from 'react-native';
import App from '../App';
import {
  emptySettings,
  createRecipe,
  editRecipe,
  parseRevision,
} from '../src/recipes/domain';
import { formToSettings, settingsToForm } from '../src/recipes/form';
import { differences } from '../src/compare/domain';
import { mediaReference, GalleryExample } from '../src/gallery/domain';
import {
  searchExamples,
  searchRecipes,
  savedLightsFor,
} from '../src/recipes/notebook';
import { GalleryNotebook } from '../src/gallery/GalleryNotebook';
import { createRecipeServices } from '../src/storage/nativeRecipeStorage';
import { GalleryAdapter, Preview } from '../src/gallery/gallery';

const date = '2026-09-18T12:00:00.000Z';
const first = createRecipe(
  { name: 'Walk', notes: '', settings: emptySettings() },
  'r',
  'v1',
  date,
);
const second = editRecipe(
  first,
  { name: 'Evening', notes: '', settings: emptySettings() },
  'v2',
  date,
);
const examples: GalleryExample[] = Array.from({ length: 5 }, (_, i) => ({
  id: 'e' + i,
  reference: mediaReference('photo' + i),
  revisionId: i === 0 ? 'v1' : 'v2',
  light: i === 0 ? 'Blue hour' : 'Shade',
  note: i === 0 ? 'Harbor reflections' : 'Trees',
}));

test('new fields round trip and compare while legacy values remain intact', () => {
  const old = Object.fromEntries(
    Object.entries(first.settings).filter(
      ([key]) =>
        ![
          'kelvin',
          'grainRoughness',
          'grainSize',
          'colorChrome',
          'colorChromeFxBlue',
        ].includes(key),
    ),
  );
  const legacy = parseRevision({
    ...first,
    settings: {
      ...old,
      simulation: { kind: 'unknown', raw: 'Custom look' },
      redShift: { kind: 'unknown', raw: { old: [1, false] } },
      extra: { grain: 'old value' },
    },
  });
  const form = settingsToForm(legacy.settings);
  const updated = formToSettings(
    {
      ...form,
      grainRoughness: 'Strong',
      grainSize: 'Large',
      colorChrome: 'Weak',
      colorChromeFxBlue: 'Off',
      kelvin: '5250',
    },
    legacy.settings,
  );
  expect(updated.kelvin).toEqual({ kind: 'known', value: 5250 });
  expect(updated.redShift).toEqual(legacy.settings.redShift);
  expect(updated.simulation).toEqual(legacy.settings.simulation);
  expect(updated.extra).toEqual({ grain: 'old value' });
  const next = editRecipe(legacy, { ...legacy, settings: updated }, 'v3', date);
  expect(parseRevision(JSON.parse(JSON.stringify(next)))).toEqual(next);
  expect(
    differences(legacy, next).find(item => item.label === 'Kelvin')?.status,
  ).toBe('Unknown');
  expect(
    differences(next, {
      ...next,
      settings: { ...updated, kelvin: { kind: 'known', value: 5600 } },
    }).find(item => item.label === 'Kelvin')?.status,
  ).toBe('Changed');
  for (const kelvin of ['2490', '10010', '5251', '5250.5']) {
    expect(() => formToSettings({ ...form, kelvin }, legacy.settings)).toThrow(
      'Kelvin',
    );
  }
  for (const kelvin of ['2500', '10000']) {
    expect(formToSettings({ ...form, kelvin }, legacy.settings).kelvin).toEqual(
      { kind: 'known', value: Number(kelvin) },
    );
  }
});

test('search uses attributed historical names, revision numbers, light and notes', () => {
  expect(searchRecipes([first, second], 'even')).toEqual([second]);
  expect(searchRecipes([first, second], 'walk')).toEqual([]);
  expect(searchExamples(examples, [first, second], 'blue harbor')).toEqual([
    examples[0],
  ]);
  expect(searchExamples(examples, [first, second], 'walk revision 1')).toEqual([
    examples[0],
  ]);
  expect(
    searchExamples(examples, [first, second], 'shade evening'),
  ).toHaveLength(4);
  expect(
    savedLightsFor(
      'r',
      [first, second],
      [{ light: 'Blue hour', revisionId: 'v1' }],
    ),
  ).toEqual([{ light: 'Blue hour', revisionId: 'v1' }]);
});

test('unknown simulation aliases survive decode, untouched edits and storage', async () => {
  const historical = parseRevision({
    ...first,
    settings: {
      ...first.settings,
      simulation: { kind: 'unknown', raw: 'PROVIA/Standard' },
    },
  });
  const form = settingsToForm(historical.settings);
  const edited = editRecipe(
    historical,
    {
      name: historical.name,
      notes: 'Updated notes',
      settings: formToSettings(form, historical.settings),
    },
    'v3',
    date,
  );
  let document = JSON.stringify({ schemaVersion: 1, revisions: [historical] });
  const services = createRecipeServices({
    async loadMetadata() {
      return document;
    },
    async compareAndSwapMetadata(expected, value) {
      if (expected !== document) {
        return false;
      }
      document = value;
      return true;
    },
    async newId() {
      return 'unused';
    },
  });
  await services.store.load();
  await services.store.append(edited);
  await services.store.load();
  for (const revision of services.store.revisions) {
    expect(revision.settings.simulation).toEqual({
      kind: 'unknown',
      raw: 'PROVIA/Standard',
    });
  }
  expect(
    createRecipe({ ...historical }, 'new', 'new-v1', date).settings.simulation,
  ).toEqual({ kind: 'known', value: 'Provia' });
});

test('Android Back follows the detail and checklist origins', async () => {
  const handlers = new Set<
    Parameters<typeof BackHandler.addEventListener>[1]
  >();
  const backListener = jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      handlers.add(handler);
      return {
        remove() {
          handlers.delete(handler);
        },
      };
    });
  const adapter: GalleryAdapter = {
    async pick() {
      return null;
    },
    async preview() {
      return { state: 'offline' };
    },
    async acquire() {},
    async release() {},
    async ownedGrants() {
      return [];
    },
  };
  const services = createRecipeServices(
    {
      async loadMetadata() {
        return JSON.stringify({
          schemaVersion: 2,
          revisions: [first, second],
          examples,
        });
      },
      async compareAndSwapMetadata() {
        return true;
      },
      async newId() {
        return 'unused';
      },
    },
    adapter,
  );
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const nodes = (label: string) =>
    screen!.root.findAllByProps({ accessibilityLabel: label });
  const press = async (label: string) => {
    await act(async () => {
      nodes(label)[0].props.onPress();
    });
  };
  const back = async () => {
    await act(async () => {
      const handler = Array.from(handlers).pop()!;
      expect(handler({} as Parameters<typeof handler>[0])).toBe(true);
    });
  };
  try {
    await press('Evening');
    expect(nodes('Back to recipes').length).toBeGreaterThan(0);
    await press('Manual checklist');
    await back();
    expect(nodes('Manual checklist').length).toBeGreaterThan(0);
    await back();
    expect(nodes('Evening').length).toBeGreaterThan(0);
    await press('Field notes');
    await press('Open attributed revision');
    expect(nodes('Back to field notes').length).toBeGreaterThan(0);
    await press('Manual checklist');
    await back();
    await back();
    expect(nodes('Search field notes').length).toBeGreaterThan(0);
  } finally {
    await act(async () => {
      screen!.unmount();
    });
    backListener.mockRestore();
  }
});

test('display sources bypass preflight when the adapter supports cancellable views', async () => {
  const preview = jest.fn(async (): Promise<Preview> => ({ state: 'offline' }));
  const services = createRecipeServices(
    {
      async loadMetadata() {
        return null;
      },
      async compareAndSwapMetadata() {
        return true;
      },
      async newId() {
        return 'unused';
      },
    },
    {
      async pick() {
        return null;
      },
      preview,
      displaySource: reference => ({
        state: 'available',
        uri: reference,
        native: true,
      }),
      async acquire() {},
      async release() {},
      async ownedGrants() {
        return [];
      },
    },
  );
  const reference = mediaReference('photo');
  expect(await services.gallery.displayPreview(reference)).toEqual({
    state: 'available',
    uri: reference,
    native: true,
  });
  expect(preview).not.toHaveBeenCalled();
});

test('field pages bound previews, discard on background, and open the exact revision', async () => {
  let stateListener: (state: AppStateStatus) => void = () => {};
  const listener = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_event, callback) => {
      stateListener = callback as (state: AppStateStatus) => void;
      return { remove() {} };
    });
  const resolvers: ((preview: Preview) => void)[] = [];
  const preview = jest.fn(
    () => new Promise<Preview>(resolve => resolvers.push(resolve)),
  );
  const adapter: GalleryAdapter = {
    async pick() {
      return null;
    },
    preview,
    async acquire() {},
    async release() {},
    async ownedGrants() {
      return [];
    },
  };
  const doc = JSON.stringify({
    schemaVersion: 2,
    revisions: [first, second],
    examples,
  });
  const services = createRecipeServices(
    {
      async loadMetadata() {
        return doc;
      },
      async compareAndSwapMetadata() {
        return true;
      },
      async newId() {
        return 'id';
      },
    },
    adapter,
  );
  await services.store.load();
  const open = jest.fn();
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(
      <GalleryNotebook
        services={services}
        revisions={[first, second]}
        onBusy={() => {}}
        onOpenRevision={open}
      />,
    );
  });
  const nodes = (label: string) =>
    screen!.root.findAllByProps({ accessibilityLabel: label });
  try {
    await act(async () => {
      stateListener('background');
    });
    await act(async () => {
      resolvers.forEach(resolve =>
        resolve({ state: 'available', uri: 'late' }),
      );
    });
    expect(screen!.root.findAllByType(Image)).toHaveLength(0);
    await act(async () => {
      stateListener('active');
    });
    expect(preview).toHaveBeenCalledTimes(6);
    await act(async () => {
      resolvers
        .slice(3)
        .forEach(resolve => resolve({ state: 'available', uri: 'ok' }));
    });
    expect(screen!.root.findAllByType(Image)).toHaveLength(3);
    await act(async () => {
      nodes('Next page')[0].props.onPress();
    });
    expect(screen!.root.findAllByType(Image)).toHaveLength(0);
    expect(preview).toHaveBeenCalledTimes(8);
    await act(async () => {
      nodes('Search field notes')[0].props.onChangeText('harbor');
    });
    await act(async () => {
      nodes('Open attributed revision')[0].props.onPress();
    });
    expect(open).toHaveBeenCalledWith('v1');
  } finally {
    await act(async () => {
      screen!.unmount();
      resolvers.forEach(resolve => resolve({ state: 'offline' }));
    });
    listener.mockRestore();
  }
});
