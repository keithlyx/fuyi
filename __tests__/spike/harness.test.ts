/**
 * Harness facade tests.
 *
 * Prove the identity gate, the sanitized record path, and the no-false-success
 * behaviour end to end through the facade used by the root screen.
 *
 * @format
 */

import { createStaticBuildIdentitySource } from '../../spike/diagnostics/buildIdentity';
import { createDiagnosticHarness } from '../../spike/diagnostics/harness';
import { createFakeTransport, observedReachability } from './fakes';

const FULL_SHA = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80123';

const PRESENT = createStaticBuildIdentitySource({
  commitSha: FULL_SHA,
  version: '0.0.1',
  build: '1',
  channel: 'spike',
});

const DATE = new Date(Date.UTC(2026, 8, 19, 12, 0, 0));

describe('createDiagnosticHarness', () => {
  it('reports that it cannot run and gives a precise reason when identity is missing', () => {
    const harness = createDiagnosticHarness({
      identitySource: createStaticBuildIdentitySource({}),
      transport: createFakeTransport({ reachability: observedReachability() }),
      platform: 'ANDROID',
    });

    expect(harness.canRun()).toBe(false);
    expect(harness.blockedReason()).toContain('commitSha');
    expect(harness.blockedReason()).toContain('NOT_RUN');
  });

  it('returns NOT_RUN for every operation without executing the transport when identity is missing', async () => {
    let transportCalls = 0;
    const transport = createFakeTransport({
      reachability: observedReachability(),
    });
    const guarded = {
      ...transport,
      async probeReachability() {
        transportCalls += 1;
        return transport.probeReachability();
      },
    };
    const harness = createDiagnosticHarness({
      identitySource: createStaticBuildIdentitySource({}),
      transport: guarded,
      platform: 'ANDROID',
    });

    const steps = await harness.runAll();
    expect(steps).toHaveLength(6);
    expect(steps.every(step => step.outcome === 'NOT_RUN')).toBe(true);
    expect(steps.every(step => step.observation === null)).toBe(true);
    expect(transportCalls).toBe(0);
  });

  it('executes operations and assembles a sanitized record when identity is present', async () => {
    const harness = createDiagnosticHarness({
      identitySource: PRESENT,
      transport: createFakeTransport({
        reachability: observedReachability(),
      }),
      platform: 'ANDROID',
      date: () => DATE,
      sequence: () => 1,
    });

    expect(harness.canRun()).toBe(true);
    const steps = await harness.runAll();
    const record = harness.buildRecord(steps);

    expect(record.buildIdentity.status).toBe('PRESENT');
    expect(record.steps).toHaveLength(6);
    expect(record.privacy.prohibitedDataIncluded).toBe('NO');
    expect(record.runId).toBe('RUN-20260919-0001');
  });

  it.each([
    [
      'a placeholder version',
      { commitSha: FULL_SHA, build: '1', version: 'latest' },
    ],
    [
      'a malformed commit SHA',
      { commitSha: 'not-a-sha', version: '0.0.1', build: '1' },
    ],
    [
      'an abbreviated commit SHA',
      { commitSha: FULL_SHA.slice(0, 7), version: '0.0.1', build: '1' },
    ],
    ['a missing build number', { commitSha: FULL_SHA, version: '0.0.1' }],
  ])(
    'refuses to run with %s and never invents identity',
    async (_label, input) => {
      const harness = createDiagnosticHarness({
        identitySource: createStaticBuildIdentitySource(input),
        transport: createFakeTransport({
          reachability: observedReachability(),
        }),
        platform: 'ANDROID',
      });

      expect(harness.canRun()).toBe(false);
      const step = await harness.runOne('LOCAL_REACHABILITY');
      expect(step.outcome).toBe('NOT_RUN');
      expect(step.observation).toBeNull();
    },
  );

  it('never reports SUCCESS for a reachability step the transport leaves unresolved', async () => {
    const harness = createDiagnosticHarness({
      identitySource: PRESENT,
      transport: createFakeTransport({}),
      platform: 'ANDROID',
    });
    const step = await harness.runOne('LOCAL_REACHABILITY');
    expect(step.outcome).not.toBe('SUCCESS');
  });

  it('keeps platform-specific behavior explicit', async () => {
    const harness = createDiagnosticHarness({
      identitySource: PRESENT,
      transport: createFakeTransport({}),
      platform: 'IOS',
    });
    const step = await harness.runOne('DISCOVERY_PAIRING');
    expect(step.platform).toBe('IOS');
    expect(step.operatorAction).toContain('NSBluetoothAlwaysUsageDescription');
  });
});
