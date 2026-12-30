import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Alert, AppState, AppStateStatus, Image } from 'react-native';
import App from '../App';
import { mediaReference } from '../src/gallery/domain';
import { GalleryAdapter } from '../src/gallery/gallery';
import { createRecipeServices } from '../src/storage/nativeRecipeStorage';
import { GalleryNotebook } from '../src/gallery/GalleryNotebook';
import { Preview } from '../src/gallery/gallery';

test('preview and confirm from a revision, then edit and relink from field notes', async () => {
  let document: string | null = null;
  let id = 0;
  let selected = mediaReference('a');
  const grants = new Set<string>();
  const adapter: GalleryAdapter = {
    async pick() {
      return selected;
    },
    async preview(reference) {
      return { state: 'available', uri: 'preview:' + reference };
    },
    async acquire(reference) {
      grants.add(reference);
    },
    async release(reference) {
      grants.delete(reference);
    },
    async ownedGrants() {
      return Array.from(grants).map(mediaReference);
    },
  };
  const services = createRecipeServices(
    {
      async loadMetadata() {
        return document;
      },
      async compareAndSwapMetadata(expected, value) {
        if (document !== expected) {
          return false;
        }
        document = value;
        return true;
      },
      async newId() {
        return 'id-' + ++id;
      },
    },
    adapter,
  );
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={services} />);
  });
  const node = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  const press = async (label: string) => {
    await act(async () => {
      await node(label).props.onPress();
    });
  };
  await press('Create recipe');
  await act(async () => {
    node('Recipe name').props.onChangeText('Walk');
  });
  await press('Save revision');
  await press('Add example');
  await press('Choose JPEG');
  expect(screen!.root.findAllByType(Image)).toHaveLength(1);
  expect(grants.size).toBe(0);
  await act(async () => {
    node('Light').props.onChangeText('Shade');
  });
  await press('Save example');
  expect(services.store.examples[0].light).toBe('Shade');
  expect(services.store.examples[0].revisionId).toBe(
    services.store.revisions[0].id,
  );
  await press('Field notes');
  await press('Edit attribution and notes');
  await press('Unassigned');
  await press('Save example');
  expect(services.store.examples[0].revisionId).toBeNull();
  selected = mediaReference('b');
  await press('Relink image');
  await press('Choose JPEG');
  expect(services.store.examples[0].reference).toBe('a');
  await press('Confirm relink');
  expect(services.store.examples[0].reference).toBe('b');
  expect(grants).toEqual(new Set(['b']));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await press('Unlink image');
  expect(services.store.examples).toHaveLength(1);
  await act(async () => {
    alert.mock.calls[0][2]
      ?.find(button => button.text === 'Unlink')
      ?.onPress?.();
  });
  alert.mockRestore();
  expect(services.store.examples).toHaveLength(0);
  await act(async () => {
    screen!.unmount();
  });
});

test('background and resume discard both pending and displayed previews', async () => {
  let change: (state: AppStateStatus) => void = () => {};
  const listener = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_type, callback) => {
      change = callback as (state: AppStateStatus) => void;
      return { remove() {} };
    });
  let resolvePreview!: (preview: Preview) => void;
  const delayed = new Promise<Preview>(resolve => {
    resolvePreview = resolve;
  });
  let preview = () => delayed;
  const adapter: GalleryAdapter = {
    async pick() {
      return mediaReference('a');
    },
    preview: () => preview(),
    async acquire() {},
    async release() {},
    async ownedGrants() {
      return [];
    },
  };
  const services = createRecipeServices(
    {
      async loadMetadata() {
        return null;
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
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(
      <GalleryNotebook
        services={services}
        revisions={[]}
        initialRevision="v1"
        onBusy={() => {}}
      />,
    );
  });
  const button = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  await act(async () => {
    button('Choose JPEG').props.onPress();
  });
  await act(async () => {
    change('background');
    change('active');
    resolvePreview({ state: 'available', uri: 'preview:a' });
  });
  expect(screen!.root.findAllByType(Image)).toHaveLength(0);
  expect(button('Save example').props.disabled).toBe(true);
  preview = async () => ({ state: 'available', uri: 'preview:a' });
  await act(async () => {
    button('Choose JPEG').props.onPress();
  });
  expect(screen!.root.findAllByType(Image)).toHaveLength(1);
  await act(async () => {
    change('background');
    change('active');
  });
  expect(screen!.root.findAllByType(Image)).toHaveLength(0);
  await act(async () => {
    screen!.unmount();
  });
  listener.mockRestore();
});
