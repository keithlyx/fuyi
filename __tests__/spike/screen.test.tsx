/**
 * Diagnostic harness root-screen smoke test.
 *
 * Renders the disposable spike root with react-test-renderer and asserts the
 * honest states: bounded operations are listed, missing identity is reported,
 * and no operation claims success before it is observed.
 *
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

import DiagnosticHarnessScreen from '../../spike/DiagnosticHarnessScreen';
import { createStaticBuildIdentitySource } from '../../spike/diagnostics/buildIdentity';
import { createDiagnosticHarness } from '../../spike/diagnostics/harness';
import { createFakeTransport, observedReachability } from './fakes';

const MISSING_IDENTITY_HARNESS = createDiagnosticHarness({
  identitySource: createStaticBuildIdentitySource({}),
  transport: createFakeTransport({}),
  platform: 'ANDROID',
});

const PRESENT_IDENTITY_HARNESS = createDiagnosticHarness({
  identitySource: createStaticBuildIdentitySource({
    commitSha: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80123',
    version: '0.0.1',
    build: '1',
  }),
  transport: createFakeTransport({ reachability: observedReachability() }),
  platform: 'ANDROID',
});

const PRESENT_IDENTITY_UNRESOLVED_HARNESS = createDiagnosticHarness({
  identitySource: createStaticBuildIdentitySource({
    commitSha: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80123',
    version: '0.0.1',
    build: '1',
  }),
  transport: createFakeTransport({}),
  platform: 'ANDROID',
});

async function render(
  harness = MISSING_IDENTITY_HARNESS,
): Promise<ReactTestRenderer.ReactTestRenderer> {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <DiagnosticHarnessScreen harness={harness} />,
    );
  });
  if (tree === undefined) {
    throw new Error('Renderer did not produce a tree.');
  }
  return tree;
}

function textContent(tree: ReactTestRenderer.ReactTestRenderer): string {
  return JSON.stringify(tree.toJSON());
}

describe('DiagnosticHarnessScreen', () => {
  it('renders each bounded operation', async () => {
    const tree = await render();
    const text = textContent(tree);
    for (const label of [
      'Discovery / pairing',
      'Wake / automatic handoff',
      'Manual Wi-Fi fallback',
      'Local reachability',
      'Basic status',
      'Bounded media page',
    ]) {
      expect(text).toContain(label);
    }
  });

  it('reports missing build identity rather than inventing one', async () => {
    const tree = await render();
    const text = textContent(tree);
    expect(text).toContain('MISSING');
    expect(text).toMatch(/commit/i);
  });

  it('states that no step has run before any operation executes', async () => {
    const tree = await render();
    expect(textContent(tree)).toContain('NOT RUN');
  });

  it('warns that it is disposable spike tooling with no hardware claim', async () => {
    const tree = await render();
    const text = textContent(tree);
    expect(text).toContain('Disposable spike tooling');
    expect(text).toContain('No hardware result is claimed');
  });

  it('executes all bounded operations and previews a sanitized record', async () => {
    const tree = await render(PRESENT_IDENTITY_HARNESS);
    const button = tree.root.findByProps({
      accessibilityLabel: 'Run all bounded operations',
    });

    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });

    const text = textContent(tree);
    expect(text).toContain('Sanitized run record preview');
    expect(text).toContain('Prohibited-data check:');
    expect(text).toContain('PASS');
    expect(text).toContain('SUCCESS (observed)');
  });

  it('shows NOT RUN for an operation invoked while identity is missing', async () => {
    const tree = await render(MISSING_IDENTITY_HARNESS);
    const button = tree.root.findByProps({
      accessibilityLabel: 'Run Local reachability',
    });

    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });

    const text = textContent(tree);
    expect(text).toContain('NOT RUN');
    expect(text).not.toContain('SUCCESS (observed)');
  });

  it('does not report success for a single operation when the transport is unresolved', async () => {
    const tree = await render(PRESENT_IDENTITY_UNRESOLVED_HARNESS);
    const button = tree.root.findByProps({
      accessibilityLabel: 'Run Local reachability',
    });

    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });

    const text = textContent(tree);
    expect(text).not.toContain('SUCCESS (observed)');
  });
});
