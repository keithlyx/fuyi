/**
 * Deterministic tests for the synthetic scenario registry.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * These tests prove only that the mock registry is deterministic, bounded, and
 * honest about its support status. They are not hardware verification and must
 * never be cited as Ricoh compatibility evidence. Failure and privacy paths
 * are exercised before the synthetic happy path.
 *
 * @format
 */

import {
  CAPABILITY_STATUSES,
  EVIDENCE_QUALITIES,
  MEDIA_COUNT_BUCKETS,
  MOCK_MAX_ATTEMPTS,
  SCENARIO_IDS,
  SYNTHETIC_CAPABILITY_STATUS,
  SYNTHETIC_EVIDENCE_QUALITY,
  SYNTHETIC_MODE,
  type SyntheticScenarioId,
} from '../../mock/contracts';
import {
  SCENARIO_ORDER,
  SCENARIOS,
  getScenario,
  listScenarios,
  replayScenario,
} from '../../mock/scenarios';

describe('synthetic scenario registry coverage', () => {
  it('exposes every declared scenario id exactly once', () => {
    expect(SCENARIO_ORDER).toHaveLength(SCENARIO_IDS.length);
    for (const id of SCENARIO_IDS) {
      expect(SCENARIO_ORDER).toContain(id);
      expect(getScenario(id).id).toBe(id);
    }
    expect(new Set(SCENARIO_ORDER).size).toBe(SCENARIO_ORDER.length);
  });

  it('covers every failure mode required by the specification', () => {
    const required: readonly SyntheticScenarioId[] = [
      'DISCONNECTED',
      'DISCOVERY_TIMEOUT',
      'PERMISSION_DENIED',
      'USER_ACTION_REQUIRED',
      'BLE_CONNECTED_UNREACHABLE',
      'MANUAL_WIFI_REQUIRED',
      'SLEEP_RECOVERY_RETRY',
      'REQUEST_TIMEOUT',
      'MALFORMED_OBSERVATION',
      'CANCELLED',
      'PROCESS_INTERRUPTED',
    ];
    for (const id of required) {
      expect(SCENARIOS[id].id).toBe(id);
    }
  });

  it('lists failures before the synthetic reachable happy path', () => {
    const reachableIndex = SCENARIO_ORDER.indexOf('ROUTE_BOUND_REACHABLE');
    const failureIds: readonly SyntheticScenarioId[] = [
      'DISCOVERY_TIMEOUT',
      'PERMISSION_DENIED',
      'BLE_CONNECTED_UNREACHABLE',
      'MANUAL_WIFI_REQUIRED',
      'REQUEST_TIMEOUT',
      'MALFORMED_OBSERVATION',
      'CANCELLED',
      'PROCESS_INTERRUPTED',
    ];
    for (const id of failureIds) {
      expect(SCENARIO_ORDER.indexOf(id)).toBeLessThan(reachableIndex);
    }
  });

  it('keeps BLE pairing and association separate from reachability', () => {
    const scenario = SCENARIOS.BLE_CONNECTED_UNREACHABLE;
    expect(scenario.pairing?.sessionState).toBe('ESTABLISHED');
    expect(scenario.association?.associationState).toBe('ASSOCIATED');
    expect(scenario.routeReachability?.routeBound).toBe(true);
    expect(scenario.routeReachability?.reachable).toBe(false);
  });
});

describe('bounded retry and replay determinism', () => {
  it('never plans more than one bounded retry', () => {
    for (const scenario of listScenarios()) {
      expect(scenario.retry.maxAttempts).toBe(MOCK_MAX_ATTEMPTS);
      expect(scenario.retry.bounded).toBe(true);
      expect(scenario.retry.attemptsUsed).toBeLessThanOrEqual(
        scenario.retry.maxAttempts,
      );
      expect(scenario.retry.attemptsUsed).toBeGreaterThanOrEqual(0);
    }
  });

  it('replays identical fixtures for identical attempts', () => {
    for (const id of SCENARIO_IDS) {
      const first = JSON.stringify(replayScenario(id, 0));
      const second = JSON.stringify(replayScenario(id, 0));
      expect(second).toBe(first);
    }
  });

  it('rejects attempts beyond the bounded maximum', () => {
    expect(() => replayScenario('SLEEP_RECOVERY_RETRY', 2)).toThrow(RangeError);
    expect(() => replayScenario('DISCOVERY_TIMEOUT', -1)).toThrow(RangeError);
    expect(() => replayScenario('DISCONNECTED', 0.5)).toThrow(RangeError);
  });

  it('records a single consumed retry on the recovery scenario', () => {
    const scenario = SCENARIOS.SLEEP_RECOVERY_RETRY;
    expect(scenario.retry.retryPlanned).toBe(true);
    expect(scenario.retry.attemptsUsed).toBe(MOCK_MAX_ATTEMPTS);
    expect(() => replayScenario('SLEEP_RECOVERY_RETRY', 1)).not.toThrow();
  });
});

describe('bounded media counts', () => {
  const mediaIds: readonly SyntheticScenarioId[] = [
    'MEDIA_PAGE_EMPTY',
    'MEDIA_PAGE_SMALL',
    'MEDIA_PAGE_OVER_BOUND',
  ];

  it('covers zero, one-to-five, and over-bound counts', () => {
    const buckets = mediaIds.map(id => SCENARIOS[id].mediaPage?.countBucket);
    expect(buckets).toEqual(['0', '1-5', 'OVER_BOUND']);
  });

  it('uses only declared media count buckets', () => {
    for (const id of mediaIds) {
      const bucket = SCENARIOS[id].mediaPage?.countBucket;
      expect(bucket).toBeDefined();
      expect(MEDIA_COUNT_BUCKETS).toContain(bucket);
    }
  });

  it('flags the over-bound page and rejects it as a capability gate', () => {
    const overBound = SCENARIOS.MEDIA_PAGE_OVER_BOUND;
    expect(overBound.mediaPage?.overBound).toBe(true);
    expect(overBound.mediaPage?.hasMore).toBeNull();
    expect(overBound.error?.category).toBe('CAPABILITY_GATE');
  });

  it('keeps bounded pages free of over-bound errors', () => {
    expect(SCENARIOS.MEDIA_PAGE_EMPTY.mediaPage?.overBound).toBe(false);
    expect(SCENARIOS.MEDIA_PAGE_SMALL.mediaPage?.overBound).toBe(false);
    expect(SCENARIOS.MEDIA_PAGE_EMPTY.error).toBeUndefined();
    expect(SCENARIOS.MEDIA_PAGE_SMALL.error).toBeUndefined();
  });
});

describe('normalized error shape', () => {
  it('normalizes every error to category, phase, flags, and safe codes', () => {
    for (const scenario of listScenarios()) {
      if (scenario.error === undefined) {
        continue;
      }
      const error = scenario.error;
      expect(error.synthetic).toBe(SYNTHETIC_MODE);
      expect(error.category).toBeTruthy();
      expect(error.phase).toBeTruthy();
      expect(typeof error.retryable).toBe('boolean');
      expect(typeof error.requiresUserAction).toBe('boolean');
      expect(error.supportCode).toMatch(/^MOCK-[A-Z0-9-]+$/);
      expect(error.messageKey).toMatch(/^mock\./);
    }
  });

  it('keeps actionable errors paired with a non-generic user action', () => {
    for (const scenario of listScenarios()) {
      if (scenario.error === undefined) {
        continue;
      }
      if (scenario.error.requiresUserAction) {
        expect(scenario.userAction.required).toBe(true);
        expect(scenario.userAction.kind).not.toBe('NONE');
      }
    }
  });

  it('marks permission and cancellation as non-retryable', () => {
    expect(SCENARIOS.PERMISSION_DENIED.error?.retryable).toBe(false);
    expect(SCENARIOS.CANCELLED.error?.retryable).toBe(false);
    expect(SCENARIOS.MALFORMED_OBSERVATION.error?.retryable).toBe(false);
  });

  it('marks transient timeouts and sleep as retryable', () => {
    expect(SCENARIOS.DISCOVERY_TIMEOUT.error?.retryable).toBe(true);
    expect(SCENARIOS.REQUEST_TIMEOUT.error?.retryable).toBe(true);
    expect(SCENARIOS.SLEEP_RECOVERY_RETRY.error?.retryable).toBe(true);
  });
});

describe('explicit synthetic and unknown evidence', () => {
  it('marks every scenario and sub-observation as synthetic', () => {
    for (const scenario of listScenarios()) {
      expect(scenario.synthetic).toBe(SYNTHETIC_MODE);
      const subObservations = [
        scenario.discovery,
        scenario.pairing,
        scenario.association,
        scenario.routeReachability,
        scenario.statusShape,
        scenario.mediaPage,
        scenario.error,
      ];
      for (const observation of subObservations) {
        if (observation !== undefined) {
          expect(observation.synthetic).toBe(SYNTHETIC_MODE);
        }
      }
    }
  });

  it('keeps capability status and evidence quality separate and UNKNOWN', () => {
    for (const scenario of listScenarios()) {
      expect(scenario.capability.capabilityStatus).toBe(
        SYNTHETIC_CAPABILITY_STATUS,
      );
      expect(scenario.capability.evidenceQuality).toBe(
        SYNTHETIC_EVIDENCE_QUALITY,
      );
      expect(scenario.capability.capabilityStatus).not.toBe('SUPPORTED');
      expect(scenario.capability.evidenceQuality).not.toBe('HARDWARE-VERIFIED');
    }
  });

  it('never lets a reachability observation claim hardware evidence', () => {
    for (const scenario of listScenarios()) {
      if (scenario.routeReachability === undefined) {
        continue;
      }
      expect(scenario.routeReachability.evidenceQuality).toBe(
        SYNTHETIC_EVIDENCE_QUALITY,
      );
    }
    expect(SCENARIOS.ROUTE_BOUND_REACHABLE.routeReachability?.reachable).toBe(
      true,
    );
    expect(
      SCENARIOS.ROUTE_BOUND_REACHABLE.capability.capabilityStatus,
    ).not.toBe('SUPPORTED');
  });

  it('does not contain evidence-bearing capability values anywhere', () => {
    const serialized = JSON.stringify(listScenarios());
    expect(serialized).not.toContain('"SUPPORTED"');
    expect(serialized).not.toContain('"HARDWARE-VERIFIED"');
    expect(CAPABILITY_STATUSES).toContain(SYNTHETIC_CAPABILITY_STATUS);
    expect(EVIDENCE_QUALITIES).toContain(SYNTHETIC_EVIDENCE_QUALITY);
  });

  it('exposes redacted status shapes without values', () => {
    const withShape = listScenarios().filter(
      scenario => scenario.statusShape !== undefined,
    );
    expect(withShape.length).toBeGreaterThan(0);
    for (const scenario of withShape) {
      const shape = scenario.statusShape;
      if (shape === undefined) {
        continue;
      }
      expect(shape.valuesIncluded).toBe(false);
      expect(shape.fieldCount).toBe(shape.fieldShapes.length);
      for (const field of shape.fieldShapes) {
        expect(field.type).toBeTruthy();
        expect(field).not.toHaveProperty('value');
      }
    }
  });
});
