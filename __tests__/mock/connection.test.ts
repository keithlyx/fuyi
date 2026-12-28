/**
 * Behavioral tests for the synthetic connection/recovery coordinator.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * These tests prove the coordinator is deterministic, bounded, privacy-safe,
 * and honest about its synthetic status. They are not platform, transport, or
 * hardware verification and must never be cited as Ricoh compatibility evidence.
 * Failure, recovery, cancellation, and interruption paths are exercised before
 * the synthetic reachable happy path.
 *
 * @format
 */

import {
  CAPABILITY_STATUSES,
  EVIDENCE_QUALITIES,
  MOCK_MAX_ATTEMPTS,
  SCENARIO_IDS,
  SYNTHETIC_CAPABILITY_STATUS,
  SYNTHETIC_EVIDENCE_QUALITY,
  SYNTHETIC_MODE,
  type ConnectionPhase,
} from '../../mock/contracts';
import {
  CONNECTION_OUTCOMES,
  CONNECTION_STOP_REASONS,
  DETAILED_PHASES,
  SyntheticConnectionBoundaryError,
  USER_STATES,
  connectionPhaseToDetailedPhase,
  detailedPhaseToUserState,
  findSyntheticClaimViolations,
  runAllScenarios,
  runScenario,
  serializeSyntheticConnectionResult,
  type SyntheticConnectionRun,
} from '../../mock/connection';
import { findProhibitedPatterns, findProtocolTerms } from '../../mock/privacy';
import { listScenarios } from '../../mock/scenarios';

const ALL_PHASES: readonly ConnectionPhase[] = [
  'DISCONNECTED',
  'DISCOVERING',
  'PAIRING',
  'SESSION_ESTABLISHED',
  'ASSOCIATING',
  'ROUTE_BOUND',
  'RECOVERING',
  'ACTION_REQUIRED',
  'CANCELLED',
  'INTERRUPTED',
  'UNKNOWN',
];

function sourcePhases(run: SyntheticConnectionRun): readonly ConnectionPhase[] {
  return run.result.steps.map(step => step.sourcePhase);
}

describe('failure and action-required paths', () => {
  it('reports a discovery timeout as actionable, not as a raw failure', () => {
    const run = runScenario('DISCOVERY_TIMEOUT');
    expect(run.result.finalUserState).toBe('Action required');
    expect(run.result.stopReason).toBe('ACTION_REQUIRED');
    expect(run.result.outcome).toBe('ACTION_REQUIRED');
    expect(run.result.actionRequired).toBe(true);
    expect(run.result.reachable).toBe(false);
    expect(run.result.terminal).toBe(true);
    const errorStep = run.result.steps.find(step => step.error !== null);
    expect(errorStep?.error?.category).toBe('TIMEOUT');
    expect(errorStep?.retryable).toBe(true);
    expect(errorStep?.supportCode).toBe('MOCK-DISCOVERY-TIMEOUT');
  });

  it('reports permission denial without offering a retry', () => {
    const run = runScenario('PERMISSION_DENIED');
    expect(run.result.finalUserState).toBe('Action required');
    expect(run.result.stopReason).toBe('ACTION_REQUIRED');
    const errorStep = run.result.steps.find(step => step.error !== null);
    expect(errorStep?.error?.category).toBe('PERMISSION');
    expect(errorStep?.retryable).toBe(false);
    expect(errorStep?.actionKind).toBe('GRANT_PERMISSION');
  });

  it('maps a pairing action requirement to the action-required state', () => {
    const run = runScenario('USER_ACTION_REQUIRED');
    expect(run.result.finalUserState).toBe('Action required');
    expect(run.result.stopReason).toBe('ACTION_REQUIRED');
    expect(run.result.outcome).toBe('ACTION_REQUIRED');
  });

  it('treats an exhausted bounded retry as an honest error, not success', () => {
    const run = runScenario('REQUEST_TIMEOUT');
    expect(run.result.finalUserState).toBe('Error');
    expect(run.result.stopReason).toBe('RETRY_EXHAUSTED');
    expect(run.result.outcome).toBe('FAILED');
    expect(run.result.reachable).toBe(false);
    expect(run.result.retry.attemptsUsed).toBe(MOCK_MAX_ATTEMPTS);
  });

  it('treats a malformed observation as malformed and stops', () => {
    const run = runScenario('MALFORMED_OBSERVATION');
    expect(run.result.stopReason).toBe('MALFORMED');
    expect(run.result.finalUserState).toBe('Action required');
    const errorStep = run.result.steps.find(step => step.error !== null);
    expect(errorStep?.error?.category).toBe('SCHEMA');
  });
});

describe('recovery, cancellation, and interruption', () => {
  it('completes a sleep recovery with exactly one bounded retry', () => {
    const run = runScenario('SLEEP_RECOVERY_RETRY');
    expect(run.result.stopReason).toBe('COMPLETED');
    expect(run.result.outcome).toBe('SYNTHETIC_REACHABLE');
    expect(run.result.finalUserState).toBe('Connected (synthetic)');
    expect(run.result.reachable).toBe(true);
    expect(run.result.retry.attemptsUsed).toBe(MOCK_MAX_ATTEMPTS);
    const recovering = run.result.steps.find(
      step => step.sourcePhase === 'RECOVERING',
    );
    expect(recovering?.phase).toBe('RECOVERY');
    expect(recovering?.userState).toBe('Recovering');
    expect(recovering?.retryable).toBe(true);
  });

  it('cancels an in-flight attempt deterministically', () => {
    const run = runScenario('CANCELLED');
    expect(run.result.stopReason).toBe('CANCELLED');
    expect(run.result.outcome).toBe('CANCELLED');
    expect(run.result.finalUserState).toBe('Disconnected');
    expect(run.result.terminal).toBe(true);
    expect(run.result.steps[run.result.steps.length - 1].sourcePhase).toBe(
      'CANCELLED',
    );
  });

  it('appends at most one bounded cancellation step', () => {
    const run = runScenario('ROUTE_BOUND_REACHABLE', {
      cancelAfterPhase: 'DISCOVERING',
    });
    expect(run.cancelledAtStep).toBe(1);
    expect(run.result.stopReason).toBe('CANCELLED');
    expect(run.result.steps).toHaveLength(2);
    expect(run.result.steps[1].sourcePhase).toBe('CANCELLED');
    expect(run.result.reachable).toBe(false);
  });

  it('ignores a cancellation that targets only the final phase', () => {
    const run = runScenario('ROUTE_BOUND_REACHABLE', {
      cancelAfterPhase: 'ROUTE_BOUND',
    });
    expect(run.ignoredCancelAttempts).toBe(1);
    expect(run.cancelledAtStep).toBeNull();
    expect(run.result.stopReason).toBe('COMPLETED');
    expect(sourcePhases(run)).toHaveLength(5);
  });

  it('interrupts mid-session without fabricating durable state', () => {
    const run = runScenario('PROCESS_INTERRUPTED');
    expect(run.result.stopReason).toBe('INTERRUPTED');
    expect(run.result.outcome).toBe('INTERRUPTED');
    expect(run.result.finalUserState).toBe('Disconnected');
    expect(
      run.result.steps.some(step => step.sourcePhase === 'INTERRUPTED'),
    ).toBe(true);
  });

  it('appends at most one bounded interruption step', () => {
    const run = runScenario('BLE_CONNECTED_UNREACHABLE', {
      interruptAfterPhase: 'SESSION_ESTABLISHED',
    });
    expect(run.interruptedAtStep).toBe(2);
    expect(run.result.stopReason).toBe('INTERRUPTED');
    expect(run.result.steps).toHaveLength(3);
    expect(run.result.steps[2].sourcePhase).toBe('INTERRUPTED');
  });

  it('lets the first bounded control signal win without looping', () => {
    const run = runScenario('ROUTE_BOUND_REACHABLE', {
      cancelAfterPhase: 'DISCOVERING',
      interruptAfterPhase: 'PAIRING',
    });
    expect(run.result.stopReason).toBe('CANCELLED');
    expect(run.ignoredInterruptAttempts).toBe(0);
    expect(run.result.steps).toHaveLength(2);
  });
});

describe('retry bound and deterministic replay', () => {
  it('never exceeds one bounded retry or phase count plus one control step', () => {
    for (const run of runAllScenarios()) {
      expect(run.result.retry.maxAttempts).toBe(MOCK_MAX_ATTEMPTS);
      expect(run.result.retry.attemptsUsed).toBeLessThanOrEqual(
        MOCK_MAX_ATTEMPTS,
      );
      expect(run.result.bounded).toBe(true);
      const scenario = listScenarios().find(
        entry => entry.id === run.result.scenarioId,
      );
      expect(run.result.steps.length).toBeLessThanOrEqual(
        (scenario?.phases.length ?? 0) + 1,
      );
    }
  });

  it('replays identical output for identical inputs', () => {
    for (const id of SCENARIO_IDS) {
      expect(JSON.stringify(runScenario(id))).toBe(
        JSON.stringify(runScenario(id)),
      );
    }
    const options = { cancelAfterPhase: 'PAIRING' as const };
    expect(JSON.stringify(runScenario('ROUTE_BOUND_REACHABLE', options))).toBe(
      JSON.stringify(runScenario('ROUTE_BOUND_REACHABLE', options)),
    );
  });

  it('replays every registry scenario in declaration order', () => {
    const runs = runAllScenarios();
    expect(runs).toHaveLength(SCENARIO_IDS.length);
    expect(runs.map(run => run.result.scenarioId)).toEqual([...SCENARIO_IDS]);
  });
});

describe('simplified state mapping', () => {
  it('maps every detailed phase to a declared user state', () => {
    for (const phase of DETAILED_PHASES) {
      expect(USER_STATES).toContain(detailedPhaseToUserState(phase));
    }
  });

  it('maps every contract phase to a declared detailed phase', () => {
    for (const phase of ALL_PHASES) {
      expect(DETAILED_PHASES).toContain(connectionPhaseToDetailedPhase(phase));
    }
  });

  it('only ever emits declared user states and outcomes', () => {
    for (const run of runAllScenarios()) {
      expect(USER_STATES).toContain(run.result.finalUserState);
      expect(CONNECTION_OUTCOMES).toContain(run.result.outcome);
      expect(CONNECTION_STOP_REASONS).toContain(run.result.stopReason);
      for (const step of run.result.steps) {
        expect(USER_STATES).toContain(step.userState);
      }
    }
  });

  it('keeps the detailed phase and simplified state consistent', () => {
    const run = runScenario('DISCOVERY_TIMEOUT');
    const discovering = run.result.steps.find(
      step => step.sourcePhase === 'DISCOVERING',
    );
    expect(discovering?.phase).toBe('DISCOVERY');
    expect(discovering?.userState).toBe('Connecting');
    const disconnected = run.result.steps.find(
      step => step.sourcePhase === 'DISCONNECTED',
    );
    expect(disconnected?.phase).toBe('IDLE');
  });
});

describe('association separated from route-bound reachability', () => {
  it('never reports connected from pairing or association alone', () => {
    const run = runScenario('BLE_CONNECTED_UNREACHABLE');
    expect(run.result.steps.some(step => step.associationObserved)).toBe(true);
    expect(run.result.reachable).toBe(false);
    expect(run.result.finalUserState).not.toBe('Connected (synthetic)');
    for (const step of run.result.steps) {
      expect(step.userState).not.toBe('Connected (synthetic)');
      expect(step.routeReachabilityObserved).toBe(false);
    }
  });

  it('requires a route-bound observation before a synthetic connected state', () => {
    const unreachable = runScenario('BLE_CONNECTED_UNREACHABLE');
    const reachable = runScenario('ROUTE_BOUND_REACHABLE');
    expect(unreachable.result.outcome).toBe('FAILED');
    expect(reachable.result.reachable).toBe(true);
    expect(reachable.result.finalUserState).toBe('Connected (synthetic)');
    const routeStep = reachable.result.steps.find(
      step => step.routeReachabilityObserved,
    );
    expect(routeStep?.userState).toBe('Connected (synthetic)');
    expect(routeStep?.evidenceQuality).toBe(SYNTHETIC_EVIDENCE_QUALITY);
  });

  it('keeps a manual-association scenario actionable, not connected', () => {
    const run = runScenario('MANUAL_WIFI_REQUIRED');
    expect(run.result.finalUserState).toBe('Action required');
    expect(run.result.reachable).toBe(false);
  });
});

describe('synthetic marker, evidence honesty, and privacy', () => {
  it('marks every result and step as synthetic', () => {
    expect(SYNTHETIC_MODE).toBe('SYNTHETIC_ONLY');
    for (const run of runAllScenarios()) {
      expect(run.synthetic).toBe(SYNTHETIC_MODE);
      expect(run.result.synthetic).toBe(SYNTHETIC_MODE);
      expect(run.result.evidenceQuality).toBe(SYNTHETIC_EVIDENCE_QUALITY);
      for (const step of run.result.steps) {
        expect(step.synthetic).toBe(SYNTHETIC_MODE);
        expect(step.evidenceQuality).toBe(SYNTHETIC_EVIDENCE_QUALITY);
      }
    }
  });

  it('forces capability status and evidence quality to UNKNOWN', () => {
    for (const run of runAllScenarios()) {
      expect(run.result.capability.synthetic).toBe(SYNTHETIC_MODE);
      expect(run.result.capability.capabilityStatus).toBe(
        SYNTHETIC_CAPABILITY_STATUS,
      );
      expect(run.result.capability.evidenceQuality).toBe(
        SYNTHETIC_EVIDENCE_QUALITY,
      );
      expect(run.result.capability.capabilityStatus).not.toBe('SUPPORTED');
      expect(run.result.capability.evidenceQuality).not.toBe(
        'HARDWARE-VERIFIED',
      );
    }
  });

  it('never emits a support or hardware claim in serialized output', () => {
    for (const run of runAllScenarios()) {
      const serialized = serializeSyntheticConnectionResult(run);
      expect(serialized).toContain('"synthetic":"SYNTHETIC_ONLY"');
      expect(serialized).not.toContain('SUPPORTED');
      expect(serialized).not.toContain('HARDWARE-VERIFIED');
      expect(findSyntheticClaimViolations(serialized)).toEqual([]);
    }
    expect(CAPABILITY_STATUSES).toContain(SYNTHETIC_CAPABILITY_STATUS);
    expect(EVIDENCE_QUALITIES).toContain(SYNTHETIC_EVIDENCE_QUALITY);
  });

  it('produces privacy-safe serialized output with no prohibited data', () => {
    const serialized = JSON.stringify(runAllScenarios().map(run => run.result));
    expect(findProhibitedPatterns(serialized)).toEqual([]);
    expect(findProtocolTerms(serialized)).toEqual([]);
  });

  it('rejects a result tampered with a support claim or prohibited data', () => {
    const run = runScenario('DISCONNECTED');
    const tampered = {
      ...run,
      result: {
        ...run.result,
        capability: {
          ...run.result.capability,
          capabilityStatus: 'SUPPORTED' as const,
        },
      },
    };
    expect(() => serializeSyntheticConnectionResult(tampered)).toThrow(
      SyntheticConnectionBoundaryError,
    );
    const unsafe = {
      ...run,
      result: {
        ...run.result,
        userAction: {
          ...run.result.userAction,
          messageKey: 'https://example.test/run',
        },
      },
    };
    expect(() => serializeSyntheticConnectionResult(unsafe)).toThrow(
      SyntheticConnectionBoundaryError,
    );
    expect(() => serializeSyntheticConnectionResult(unsafe)).toThrow(
      SyntheticConnectionBoundaryError,
    );
    expect(findSyntheticClaimViolations('{"result":1}')).toContain(
      'missing-synthetic-marker',
    );
  });
});
