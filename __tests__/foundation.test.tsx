/**
 * Foundation smoke test.
 *
 * Proves that Jest, the React Native preset, TypeScript/JSX transform, and
 * react-test-renderer work together on the foundation baseline. It asserts
 * nothing about camera or product behaviour.
 *
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('foundation root renders without throwing', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
