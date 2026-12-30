import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppState, AppStateStatus, Image, Text } from 'react-native';
import App from '../App';
import { differences, lightKey, linkedExamples } from '../src/compare/domain';
import { mediaReference } from '../src/gallery/domain';
import { GalleryAdapter, MediaState } from '../src/gallery/gallery';
import { createRecipe, editRecipe, emptySettings } from '../src/recipes/domain';
import {
  createRecipeServices,
  RecipeMetadataBridge,
} from '../src/storage/nativeRecipeStorage';
import { RecipeConflictError } from '../src/storage/recipeStore';

const stamp = '2026-09-18T12:00:00.000Z';

async function fixture() {
  let document: string | null = null;
  let id = 0;
  let media: MediaState = 'available';
  const bridge: RecipeMetadataBridge = {
    async loadMetadata() {
      return document;
    },
    async compareAndSwapMetadata(expected, next) {
      if (expected !== document) {
        return false;
      }
      document = next;
      return true;
    },
    async newId() {
      return 'id-' + ++id;
    },
  };
  const adapter: GalleryAdapter = {
    async pick() {
      return null;
    },
    async preview(reference) {
      return media === 'available'
        ? { state: 'available', uri: 'preview:' + reference }
        : { state: media };
    },
    async acquire() {},
    async release() {},
    async ownedGrants() {
      return [];
    },
  };
  const services = createRecipeServices(bridge, adapter);
  await services.store.load();
  const first = await services.store.append(
    createRecipe(
      {
        name: 'Walk',
        settings: emptySettings(),
        notes: 'First notes',
      },
      'recipe',
      'v1',
      stamp,
    ),
  );
  const second = await services.store.append(
    editRecipe(
      first,
      {
        name: 'Walk',
        notes: 'Second notes',
        settings: {
          ...first.settings,
          whiteBalance: { kind: 'known', value: 'Shade' },
          redShift: { kind: 'known', value: 2 },
        },
      },
      'v2',
      stamp,
    ),
  );
  await services.store.changeExamples(() => [
    {
      id: 'e1',
      reference: mediaReference('a'),
      revisionId: 'v1',
      light: 'Open shade',
      note: '',
    },
    {
      id: 'e2',
      reference: mediaReference('b'),
      revisionId: 'v2',
      light: ' open  SHADE ',
      note: 'Second shot',
    },
    {
      id: 'e3',
      reference: mediaReference('c'),
      revisionId: null,
      light: 'Open shade',
      note: '',
    },
    {
      id: 'e4',
      reference: mediaReference('d'),
      revisionId: 'v1',
      light: 'Sun',
      note: '',
    },
  ]);
  return {
    services,
    bridge,
    adapter,
    first,
    second,
    setMedia: (state: MediaState) => {
      media = state;
    },
  };
}

test('comparison distinguishes known changes, unchanged and unknown values', async () => {
  const { first, second, services } = await fixture();
  const fields = differences(first, second);
  expect(fields.find(field => field.label === 'White balance')).toEqual({
    label: 'White balance',
    left: 'Unknown',
    right: 'Shade',
    status: 'Unknown',
  });
  const third = {
    ...second,
    settings: {
      ...second.settings,
      redShift: { kind: 'known' as const, value: 3 },
    },
  };
  expect(
    differences(second, third).find(field => field.label === 'Red shift')
      ?.status,
  ).toBe('Changed');
  expect(
    differences(second, third).find(field => field.label === 'White balance')
      ?.status,
  ).toBe('Unchanged');
  expect(lightKey(' Open  SHADE ')).toBe('open shade');
  expect(
    linkedExamples(services.store.examples, services.store.revisions).map(
      item => item.id,
    ),
  ).toEqual(['e1', 'e2', 'e4']);
});

test('preference survives restart, media loss and unlinking, with CAS protection', async () => {
  const { services, bridge, adapter, setMedia } = await fixture();
  const stale = createRecipeServices(bridge, adapter);
  await stale.store.load();
  await services.store.prefer('Open shade', 'v2');
  await expect(stale.store.prefer('Sun', 'v1')).rejects.toBeInstanceOf(
    RecipeConflictError,
  );
  setMedia('accessLost');
  const restarted = createRecipeServices(bridge, adapter);
  await restarted.store.load();
  expect(restarted.store.preferences).toEqual([
    { light: 'Open shade', revisionId: 'v2' },
  ]);
  expect(await restarted.gallery.preview(mediaReference('b'))).toEqual({
    state: 'accessLost',
  });
  await restarted.gallery.unlink('e2');
  await restarted.store.append(
    editRecipe(
      restarted.store.revisions[1],
      {
        name: 'Walk',
        settings: restarted.store.revisions[1].settings,
        notes: 'Third',
      },
      'v3',
      stamp,
    ),
  );
  const again = createRecipeServices(bridge, adapter);
  await again.store.load();
  expect(again.store.preferences[0].revisionId).toBe('v2');
  expect(
    again.store.revisions.find(item => item.id === 'v2')?.settings.redShift,
  ).toEqual({ kind: 'known', value: 2 });
  await expect(again.store.prefer('Sun', 'v2')).rejects.toThrow(
    'linked revision',
  );
});

test('Field notes compares offline previews and reopens the saved manual checklist after restart', async () => {
  const { services, bridge, adapter, setMedia } = await fixture();
  setMedia('offline');
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const button = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  const press = async (label: string) => {
    await act(async () => {
      await button(label).props.onPress();
    });
  };
  const text = () =>
    screen!.root
      .findAllByType(Text)
      .map(node => String(node.props.children))
      .join(' ');
  await press('Field notes');
  await press('Compare examples');
  await press('First · Example 1 · Walk · ' + stamp);
  await press(
    'Second · Example 2 · Walk · ' + stamp + ' · Observation: Second shot',
  );
  expect(text()).toContain('do not establish what caused');
  expect(text()).toContain('temporarily unavailable');
  expect(text()).toContain('White balance · Unknown');
  expect(screen!.root.findAllByType(Image)).toHaveLength(0);
  await press('Prefer Second revision');
  expect(text()).toContain('Manual checklist');
  expect(text()).toContain('Use C');
  expect(button('Red shift 2').props.accessibilityState.checked).toBe(false);
  await press('Red shift 2');
  expect(button('Red shift 2').props.accessibilityState.checked).toBe(true);
  await act(async () => {
    screen!.unmount();
  });
  setMedia('accessLost');
  const restarted = createRecipeServices(bridge, adapter);
  await restarted.store.load();
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={restarted} />);
  });
  await press('Field notes');
  await press('Saved light preferences');
  expect(text()).toContain('Manual checklist');
  expect(button('Red shift 2').props.accessibilityRole).toBe('checkbox');
  await press('Light · Sun');
  expect(text()).toContain('Two different linked photos');
  await act(async () => {
    screen!.unmount();
  });
}, 20000);

test('preview is aspect-fit and disposed on background, then rechecked on resume', async () => {
  const { services, setMedia } = await fixture();
  const callbacks: ((state: AppStateStatus) => void)[] = [];
  const originalListener = jest
    .mocked(AppState.addEventListener)
    .getMockImplementation();
  const listener = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_type, callback) => {
      callbacks.push(callback as (state: AppStateStatus) => void);
      return { remove() {} };
    });
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const press = async (label: string) => {
    await act(async () => {
      screen!.root.findByProps({ accessibilityLabel: label }).props.onPress();
    });
  };
  await press('Field notes');
  await press('Compare examples');
  await press('First · Example 1 · Walk · ' + stamp);
  await press(
    'Second · Example 2 · Walk · ' + stamp + ' · Observation: Second shot',
  );
  expect(screen!.root.findAllByType(Image)).toHaveLength(2);
  expect(
    screen!.root
      .findAllByType(Image)
      .every(image => image.props.resizeMode === 'contain'),
  ).toBe(true);
  await act(async () => {
    callbacks.forEach(callback => callback('background'));
  });
  expect(screen!.root.findAllByType(Image)).toHaveLength(0);
  setMedia('missing');
  await act(async () => {
    callbacks.forEach(callback => callback('active'));
  });
  expect(screen!.root.findAllByType(Image)).toHaveLength(0);
  expect(
    screen!.root
      .findAllByType(Text)
      .some(node => String(node.props.children).includes('image is missing')),
  ).toBe(true);
  await act(async () => {
    screen!.unmount();
  });
  listener.mockRestore();
  jest.mocked(AppState.addEventListener).mockImplementation(originalListener!);
});

test('attribution corrections invalidate only unsupported preferences atomically', async () => {
  const { services, bridge, adapter } = await fixture();
  await services.store.prefer('Open shade', 'v2');
  await services.store.prefer('Sun', 'v1');
  await services.store.changeExamples(current => [
    ...current,
    {
      id: 'e5',
      reference: mediaReference('other'),
      revisionId: 'v2',
      light: 'Open shade',
      note: '',
    },
  ]);
  await services.gallery.attribute('e2', {
    revisionId: 'v1',
    light: ' OPEN shade ',
    note: 'Corrected',
  });
  expect(services.store.preferences.map(item => item.revisionId)).toEqual([
    'v2',
    'v1',
  ]);
  const swap = jest
    .spyOn(bridge, 'compareAndSwapMetadata')
    .mockResolvedValueOnce(false);
  await expect(
    services.gallery.attribute('e5', {
      revisionId: 'v2',
      light: 'Cloudy',
      note: '',
    }),
  ).rejects.toBeInstanceOf(RecipeConflictError);
  swap.mockRestore();
  const restarted = createRecipeServices(bridge, adapter);
  await restarted.store.load();
  expect(restarted.store.preferences.map(item => item.revisionId)).toEqual([
    'v2',
    'v1',
  ]);
  await services.gallery.attribute('e5', {
    revisionId: 'v2',
    light: 'Cloudy',
    note: '',
  });
  await restarted.store.load();
  expect(restarted.store.preferences).toEqual([
    { light: 'Sun', revisionId: 'v1' },
  ]);
});

test('the same photo cannot be selected as independent evidence', async () => {
  const { services } = await fixture();
  await services.store.changeExamples(current =>
    current.map(item =>
      item.id === 'e2' ? { ...item, reference: mediaReference('a') } : item,
    ),
  );
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const button = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  const press = async (label: string) => {
    await act(async () => {
      button(label).props.onPress();
    });
  };
  await press('Field notes');
  expect(button('Compare examples').props.disabled).toBe(true);
  await services.store.changeExamples(current => [
    ...current,
    {
      id: 'e5',
      reference: mediaReference('other'),
      revisionId: 'v2',
      light: 'Open shade',
      note: 'Backlit',
    },
  ]);
  // Remount to read the updated notebook.
  await act(async () => {
    screen!.unmount();
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  await press('Field notes');
  await press('Compare examples');
  await press('First · Example 1 · Walk · ' + stamp);
  const duplicate = button(
    'Second · Example 2 · Walk · ' + stamp + ' · Observation: Second shot',
  );
  expect(duplicate.props.disabled).toBe(true);
  await act(async () => {
    duplicate.props.onPress();
  });
  expect(
    screen!.root.findAllByProps({
      accessibilityLabel: 'Prefer Second revision',
    }),
  ).toHaveLength(0);
  expect(
    button('Second · Example 3 · Walk · ' + stamp + ' · Observation: Backlit')
      .props.disabled,
  ).toBe(false);
  expect(button('Field notes').props.accessibilityState.selected).toBe(true);
  expect(button('Recipes').props.accessibilityState.selected).toBe(false);
  await act(async () => {
    screen!.unmount();
  });
});

test('unavailable previews can be retried or relinked from Field notes', async () => {
  const { services, setMedia } = await fixture();
  setMedia('offline');
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const press = async (label: string) => {
    await act(async () => {
      screen!.root.findByProps({ accessibilityLabel: label }).props.onPress();
    });
  };
  await press('Field notes');
  await press('Compare examples');
  await press('First · Example 1 · Walk · ' + stamp);
  await press(
    'Second · Example 2 · Walk · ' + stamp + ' · Observation: Second shot',
  );
  setMedia('available');
  await press('Retry First gallery preview');
  expect(screen!.root.findAllByType(Image)).toHaveLength(1);
  await press('Open Field notes to relink Second gallery preview');
  expect(
    screen!.root.findAllByProps({ accessibilityLabel: 'Relink image' }).length,
  ).toBeGreaterThan(0);
  await act(async () => {
    screen!.unmount();
  });
});
