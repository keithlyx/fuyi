import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ScrollView, Text } from 'react-native';
import App from '../App';
import { createRecipeServices } from '../src/storage/nativeRecipeStorage';

function testServices() {
  let document: string | null = null;
  return createRecipeServices({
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
      return 'test-id';
    },
  });
}

test('starts with empty Recipes and opens the creation destination', async () => {
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={testServices()} />);
  });
  const text = (value: string) =>
    screen!.root
      .findAllByType(Text)
      .some(node => node.props.children === value);
  expect(text('Recipes')).toBe(true);
  expect(text('No recipes yet.')).toBe(true);
  expect(screen!.root.findAllByType(ScrollView).length).toBeGreaterThan(0);
  const create = screen!.root.findByProps({
    accessibilityLabel: 'Create recipe',
  });
  expect(create.props.accessibilityRole).toBe('button');
  await act(() => create.props.onPress());
  expect(text('New recipe')).toBe(true);
}, 20000); // React Native initializes ScrollView on the first render.

test('Field notes is an empty destination and Recipes remains reachable', async () => {
  let screen: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    screen = ReactTestRenderer.create(<App services={testServices()} />);
  });
  const destination = (label: string) =>
    screen!.root.findByProps({ accessibilityLabel: label });
  await act(() => destination('Field notes').props.onPress());
  expect(
    screen!.root
      .findAllByType(Text)
      .some(node => node.props.children === 'No field notes yet.'),
  ).toBe(true);
  await act(() => destination('Recipes').props.onPress());
  expect(destination('Create recipe')).toBeDefined();
});
