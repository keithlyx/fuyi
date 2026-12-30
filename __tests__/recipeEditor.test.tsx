import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Alert, BackHandler, Text } from 'react-native';
import App from '../App';
import {
  createRecipeServices,
  RecipeMetadataBridge,
} from '../src/storage/nativeRecipeStorage';

test('create, edit, recover from a failed save and reopen history', async () => {
  let document: string | null = null;
  let fail = false;
  let id = 0;
  const bridge: RecipeMetadataBridge = {
    async loadMetadata() {
      return document;
    },
    async compareAndSwapMetadata(expected, value) {
      if (fail) {
        throw new Error('save failed');
      }
      if (document !== expected) {
        return false;
      }
      document = value;
      return true;
    },
    async newId() {
      return 'id-' + ++id;
    },
  };
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(
      <App services={createRecipeServices(bridge)} />,
    );
  });
  const node = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  const press = async (label: string) => {
    await act(async () => {
      await node(label).props.onPress();
    });
  };
  const change = async (label: string, value: string) => {
    await act(async () => {
      node(label).props.onChangeText(value);
    });
  };
  const hasText = (value: string) =>
    screen!.root
      .findAllByType(Text)
      .some(item => item.props.children === value);

  await press('Create recipe');
  await change('Recipe name', 'Walk');
  await change('Film simulation', 'Velvia');
  await press('Save revision');
  expect(hasText('Film simulation: Velvia')).toBe(true);
  await press('Edit recipe');
  await change('White balance', 'Daylight');
  fail = true;
  await press('Save revision');
  expect(
    hasText('Could not save. Your previous revisions are safe. Try again.'),
  ).toBe(true);
  expect(JSON.parse(document!).revisions).toHaveLength(1);
  fail = false;
  await press('Save revision');
  expect(hasText('White balance: Daylight')).toBe(true);
  expect(JSON.parse(document!).revisions).toHaveLength(2);
  await act(async () => {
    screen!.unmount();
  });
  await act(async () => {
    screen = ReactTestRenderer.create(
      <App services={createRecipeServices(bridge)} />,
    );
  });
  await press('Walk');
  expect(hasText('White balance: Daylight')).toBe(true);
  const old = screen!.root
    .findAllByType(Text)
    .find(
      item =>
        typeof item.props.children === 'string' &&
        item.props.children.startsWith('Walk · ') &&
        !item.props.children.endsWith('Selected'),
    );
  expect(old).toBeDefined();
  await act(async () => {
    screen!.unmount();
  });
});

test('navigation and hardware back retain a dirty draft until discard is confirmed', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let back: (() => boolean | null | undefined) | undefined;
  const listener = jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      back = () => handler({} as Parameters<typeof handler>[0]);
      return { remove: () => {} };
    });
  let screen: ReactTestRenderer.ReactTestRenderer;
  const bridge: RecipeMetadataBridge = {
    async loadMetadata() {
      return null;
    },
    async compareAndSwapMetadata() {
      return true;
    },
    async newId() {
      return 'id';
    },
  };
  await act(async () => {
    screen = ReactTestRenderer.create(
      <App services={createRecipeServices(bridge)} />,
    );
  });
  const node = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  await act(async () => {
    node('Create recipe').props.onPress();
  });
  await act(async () => {
    node('Recipe name').props.onChangeText('Draft');
  });
  await act(async () => {
    node('Field notes').props.onPress();
  });
  expect(alert).toHaveBeenCalledTimes(1);
  expect(node('Recipe name').props.value).toBe('Draft');
  await act(async () => {
    expect(back?.()).toBe(true);
  });
  expect(alert).toHaveBeenCalledTimes(2);
  const buttons = alert.mock.calls[1][2];
  await act(async () => {
    buttons?.find(button => button.text === 'Discard')?.onPress?.();
  });
  expect(node('Create recipe')).toBeDefined();
  await act(async () => {
    screen!.unmount();
  });
  alert.mockRestore();
  listener.mockRestore();
});

test('hardware back after a conflict reloads before returning to the list', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let back: (() => boolean | undefined) | undefined;
  const listener = jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      back = () => handler({} as Parameters<typeof handler>[0]);
      return { remove: () => {} };
    });
  let document: string | null = null;
  let loads = 0;
  const bridge: RecipeMetadataBridge = {
    async loadMetadata() {
      loads++;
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
      return 'id';
    },
  };
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(
      <App services={createRecipeServices(bridge)} />,
    );
  });
  const node = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  await act(async () => {
    node('Create recipe').props.onPress();
  });
  await act(async () => {
    node('Recipe name').props.onChangeText('Draft');
  });
  document = JSON.stringify({ schemaVersion: 1, revisions: [] });
  await act(async () => {
    await node('Save revision').props.onPress();
  });
  expect(node('Reload recipes')).toBeDefined();
  await act(async () => {
    expect(back?.()).toBe(true);
  });
  await act(async () => {
    alert.mock.calls[0][2]
      ?.find(button => button.text === 'Discard')
      ?.onPress?.();
  });
  expect(loads).toBe(2);
  expect(node('Create recipe')).toBeDefined();
  await act(async () => {
    screen!.unmount();
  });
  alert.mockRestore();
  listener.mockRestore();
});

test('legacy unknown JSON values are shown in the editor and details', async () => {
  let document: string | null = JSON.stringify({
    schemaVersion: 0,
    recipes: [
      {
        id: 'legacy',
        name: 'Old',
        createdAt: '2026-09-18T12:00:00.000Z',
        settings: {
          simulation: 12,
          whiteBalance: false,
          redShift: { a: [1, true] },
        },
      },
    ],
  });
  const bridge: RecipeMetadataBridge = {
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
      return 'id';
    },
  };
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(
      <App services={createRecipeServices(bridge)} />,
    );
  });
  const node = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  await act(async () => {
    node('Old').props.onPress();
  });
  expect(
    screen!.root
      .findAllByType(Text)
      .some(item => item.props.children === 'White balance: Unknown (false)'),
  ).toBe(true);
  await act(async () => {
    node('Edit recipe').props.onPress();
  });
  expect(node('Film simulation').props.value).toBe('12');
  expect(node('White balance').props.value).toBe('false');
  expect(node('Red shift').props.value).toBe('{"a":[1,true]}');
  await act(async () => {
    screen!.unmount();
  });
});
