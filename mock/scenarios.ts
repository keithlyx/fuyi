/**
 * Deterministic synthetic scenario registry.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * Every fixture below is a hand-authored abstract state machine observation:
 * phases, categories, bounded counts, timing buckets, and redacted field
 * shapes only. None of it is a camera observation, a protocol sample, or a
 * capability claim. The registry is frozen and ordered so replays are stable.
 *
 * @format
 */

import {
  MOCK_MAX_ATTEMPTS,
  SYNTHETIC_CAPABILITY_STATUS,
  SYNTHETIC_EVIDENCE_QUALITY,
  SYNTHETIC_MODE,
  type BoundedRetryObservation,
  type CapabilityEnvelope,
  type ConnectionPhase,
  type SyntheticScenario,
  type SyntheticScenarioId,
  type SyntheticScenarioRegistry,
  type UserActionObservation,
} from './contracts';

/** Freeze a phase path while preserving its literal union type. */
function phases(
  values: readonly ConnectionPhase[],
): readonly ConnectionPhase[] {
  return Object.freeze(values);
}

/** Capability envelope that every synthetic scenario must carry. */
function syntheticCapability(capabilityKey: string): CapabilityEnvelope {
  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    capabilityStatus: SYNTHETIC_CAPABILITY_STATUS,
    evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    capabilityKey,
  });
}

/** No retry is planned and none was used. */
function noRetry(): BoundedRetryObservation {
  return Object.freeze({
    attemptsUsed: 0,
    maxAttempts: MOCK_MAX_ATTEMPTS,
    bounded: true,
    retryPlanned: false,
  });
}

/** Exactly one bounded retry was consumed (the maximum permitted). */
function oneBoundedRetry(): BoundedRetryObservation {
  return Object.freeze({
    attemptsUsed: MOCK_MAX_ATTEMPTS,
    maxAttempts: MOCK_MAX_ATTEMPTS,
    bounded: true,
    retryPlanned: true,
  });
}

/** No user action required. */
function noAction(): UserActionObservation {
  return Object.freeze({
    required: false,
    kind: 'NONE',
    messageKey: 'mock.action.none',
  });
}

/** An actionable, non-generic user instruction. */
function action(
  kind: UserActionObservation['kind'],
  messageKey: string,
): UserActionObservation {
  return Object.freeze({ required: true, kind, messageKey });
}

const FROZEN_SCENARIOS: Readonly<
  Record<SyntheticScenarioId, SyntheticScenario>
> = Object.freeze({
  DISCONNECTED: Object.freeze({
    id: 'DISCONNECTED',
    category: 'DISCONNECTED',
    synthetic: SYNTHETIC_MODE,
    title: 'Idle disconnected baseline',
    phases: phases(['DISCONNECTED']),
    retry: noRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.connection.available'),
  }),

  DISCOVERY_TIMEOUT: Object.freeze({
    id: 'DISCOVERY_TIMEOUT',
    category: 'TIMEOUT',
    synthetic: SYNTHETIC_MODE,
    title: 'Discovery scan times out with no candidates',
    phases: phases(['DISCOVERING', 'DISCONNECTED']),
    discovery: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'DISCOVERING',
      discovered: false,
      candidateCountBucket: '0',
      timingBucket: 'TIMEOUT',
      permissionGranted: true,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'TIMEOUT',
      phase: 'DISCOVERING',
      retryable: true,
      requiresUserAction: true,
      supportCode: 'MOCK-DISCOVERY-TIMEOUT',
      messageKey: 'mock.discovery.timed_out',
    }),
    retry: noRetry(),
    userAction: action('RETRY', 'mock.action.retry_scan'),
    capability: syntheticCapability('synthetic.connection.available'),
  }),

  PERMISSION_DENIED: Object.freeze({
    id: 'PERMISSION_DENIED',
    category: 'PERMISSION',
    synthetic: SYNTHETIC_MODE,
    title: 'Bluetooth permission denied during discovery',
    phases: phases(['DISCOVERING', 'ACTION_REQUIRED']),
    discovery: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'DISCOVERING',
      discovered: false,
      candidateCountBucket: 'UNKNOWN',
      timingBucket: 'UNKNOWN',
      permissionGranted: false,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'PERMISSION',
      phase: 'DISCOVERING',
      retryable: false,
      requiresUserAction: true,
      supportCode: 'MOCK-PERMISSION-DENIED',
      messageKey: 'mock.permission.denied',
    }),
    retry: noRetry(),
    userAction: action('GRANT_PERMISSION', 'mock.action.grant_permission'),
    capability: syntheticCapability('synthetic.connection.available'),
  }),

  USER_ACTION_REQUIRED: Object.freeze({
    id: 'USER_ACTION_REQUIRED',
    category: 'ACTION_REQUIRED',
    synthetic: SYNTHETIC_MODE,
    title: 'Session needs an explicit user action to continue',
    phases: phases(['PAIRING', 'ACTION_REQUIRED']),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'PAIRING',
      pairingOutcome: 'FAILED',
      sessionState: 'NOT_ESTABLISHED',
      timingBucket: 'UNKNOWN',
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'PAIRING',
      phase: 'PAIRING',
      retryable: false,
      requiresUserAction: true,
      supportCode: 'MOCK-PAIRING-ACTION',
      messageKey: 'mock.pairing.action_required',
    }),
    retry: noRetry(),
    userAction: action('OPEN_DEVICE_SETTINGS', 'mock.action.open_settings'),
    capability: syntheticCapability('synthetic.pairing.available'),
  }),

  BLE_CONNECTED_UNREACHABLE: Object.freeze({
    id: 'BLE_CONNECTED_UNREACHABLE',
    category: 'UNREACHABLE',
    synthetic: SYNTHETIC_MODE,
    title: 'Pairing succeeds but local reachability never observed',
    phases: phases([
      'PAIRING',
      'SESSION_ESTABLISHED',
      'ASSOCIATING',
      'RECOVERING',
    ]),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'SESSION_ESTABLISHED',
      pairingOutcome: 'PAIRED',
      sessionState: 'ESTABLISHED',
      timingBucket: '<5s',
    }),
    association: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ASSOCIATING',
      associationState: 'ASSOCIATED',
      timingBucket: '5-15s',
    }),
    routeReachability: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ROUTE_BOUND',
      routeBound: true,
      reachable: false,
      statusClass: 'TIMEOUT',
      timingBucket: 'TIMEOUT',
      evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'REACHABILITY',
      phase: 'ROUTE_BOUND',
      retryable: true,
      requiresUserAction: false,
      supportCode: 'MOCK-ROUTE-UNREACHABLE',
      messageKey: 'mock.reachability.unreachable',
    }),
    retry: oneBoundedRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.reachability.available'),
  }),

  MANUAL_WIFI_REQUIRED: Object.freeze({
    id: 'MANUAL_WIFI_REQUIRED',
    category: 'ACTION_REQUIRED',
    synthetic: SYNTHETIC_MODE,
    title: 'Automatic association not offered; manual network action needed',
    phases: phases(['ASSOCIATING', 'ACTION_REQUIRED']),
    association: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ASSOCIATING',
      associationState: 'MANUAL_REQUIRED',
      timingBucket: '5-15s',
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'ASSOCIATION',
      phase: 'ASSOCIATING',
      retryable: true,
      requiresUserAction: true,
      supportCode: 'MOCK-MANUAL-WIFI',
      messageKey: 'mock.association.manual_required',
    }),
    retry: noRetry(),
    userAction: action('ENABLE_CAMERA_WIFI', 'mock.action.enable_camera_wifi'),
    capability: syntheticCapability('synthetic.association.manual'),
  }),

  SLEEP_RECOVERY_RETRY: Object.freeze({
    id: 'SLEEP_RECOVERY_RETRY',
    category: 'RECOVERY',
    synthetic: SYNTHETIC_MODE,
    title: 'Session sleeps, recovers with one bounded retry',
    phases: phases([
      'SESSION_ESTABLISHED',
      'ROUTE_BOUND',
      'RECOVERING',
      'ROUTE_BOUND',
    ]),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'SESSION_ESTABLISHED',
      pairingOutcome: 'PAIRED',
      sessionState: 'ESTABLISHED',
      timingBucket: '<5s',
    }),
    routeReachability: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ROUTE_BOUND',
      routeBound: true,
      reachable: true,
      statusClass: '2xx',
      timingBucket: '5-15s',
      evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'SLEEP',
      phase: 'RECOVERING',
      retryable: true,
      requiresUserAction: false,
      supportCode: 'MOCK-SLEEP-RECOVERY',
      messageKey: 'mock.recovery.sleep_recovered',
    }),
    retry: oneBoundedRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.recovery.sleep'),
  }),

  REQUEST_TIMEOUT: Object.freeze({
    id: 'REQUEST_TIMEOUT',
    category: 'TIMEOUT',
    synthetic: SYNTHETIC_MODE,
    title: 'Route-bound probe times out',
    phases: phases(['ASSOCIATING', 'ROUTE_BOUND', 'RECOVERING']),
    association: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ASSOCIATING',
      associationState: 'ASSOCIATED',
      timingBucket: '<5s',
    }),
    routeReachability: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ROUTE_BOUND',
      routeBound: true,
      reachable: false,
      statusClass: 'TIMEOUT',
      timingBucket: 'TIMEOUT',
      evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'TIMEOUT',
      phase: 'ROUTE_BOUND',
      retryable: true,
      requiresUserAction: false,
      supportCode: 'MOCK-PROBE-TIMEOUT',
      messageKey: 'mock.reachability.timed_out',
    }),
    retry: oneBoundedRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.reachability.available'),
  }),

  MALFORMED_OBSERVATION: Object.freeze({
    id: 'MALFORMED_OBSERVATION',
    category: 'MALFORMED',
    synthetic: SYNTHETIC_MODE,
    title: 'Probe returns an unparseable observation',
    phases: phases(['ROUTE_BOUND', 'DISCONNECTED']),
    statusShape: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      fieldShapes: Object.freeze([
        Object.freeze({ name: 'fieldA', type: 'string' }),
        Object.freeze({ name: 'fieldB', type: 'unknown' }),
      ]),
      fieldCount: 2,
      valuesIncluded: false,
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'SCHEMA',
      phase: 'ROUTE_BOUND',
      retryable: false,
      requiresUserAction: true,
      supportCode: 'MOCK-SCHEMA-MALFORMED',
      messageKey: 'mock.schema.malformed',
    }),
    retry: noRetry(),
    userAction: action('RETRY', 'mock.action.retry'),
    capability: syntheticCapability('synthetic.reachability.available'),
  }),

  CANCELLED: Object.freeze({
    id: 'CANCELLED',
    category: 'CANCELLED',
    synthetic: SYNTHETIC_MODE,
    title: 'User cancels an in-flight attempt',
    phases: phases(['PAIRING', 'CANCELLED']),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'PAIRING',
      pairingOutcome: 'CANCELLED',
      sessionState: 'NOT_ESTABLISHED',
      timingBucket: 'UNKNOWN',
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'USER_CANCELLED',
      phase: 'CANCELLED',
      retryable: false,
      requiresUserAction: false,
      supportCode: 'MOCK-USER-CANCELLED',
      messageKey: 'mock.session.cancelled',
    }),
    retry: noRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.pairing.available'),
  }),

  PROCESS_INTERRUPTED: Object.freeze({
    id: 'PROCESS_INTERRUPTED',
    category: 'INTERRUPTED',
    synthetic: SYNTHETIC_MODE,
    title: 'Process interrupted mid-session; no durable state retained',
    phases: phases(['SESSION_ESTABLISHED', 'INTERRUPTED', 'DISCONNECTED']),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'SESSION_ESTABLISHED',
      pairingOutcome: 'PAIRED',
      sessionState: 'ESTABLISHED',
      timingBucket: '<5s',
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'PROCESS_INTERRUPTED',
      phase: 'INTERRUPTED',
      retryable: true,
      requiresUserAction: false,
      supportCode: 'MOCK-PROCESS-INTERRUPTED',
      messageKey: 'mock.session.interrupted',
    }),
    retry: oneBoundedRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.session.durability'),
  }),

  MEDIA_PAGE_EMPTY: Object.freeze({
    id: 'MEDIA_PAGE_EMPTY',
    category: 'MEDIA_BOUNDS',
    synthetic: SYNTHETIC_MODE,
    title: 'Bounded media page with zero items',
    phases: phases(['ROUTE_BOUND']),
    mediaPage: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      countBucket: '0',
      overBound: false,
      hasMore: false,
      timingBucket: '<5s',
    }),
    retry: noRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.media.page'),
  }),

  MEDIA_PAGE_SMALL: Object.freeze({
    id: 'MEDIA_PAGE_SMALL',
    category: 'MEDIA_BOUNDS',
    synthetic: SYNTHETIC_MODE,
    title: 'Bounded media page with one-to-five items',
    phases: phases(['ROUTE_BOUND']),
    mediaPage: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      countBucket: '1-5',
      overBound: false,
      hasMore: true,
      timingBucket: '<5s',
    }),
    retry: noRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.media.page'),
  }),

  MEDIA_PAGE_OVER_BOUND: Object.freeze({
    id: 'MEDIA_PAGE_OVER_BOUND',
    category: 'MEDIA_BOUNDS',
    synthetic: SYNTHETIC_MODE,
    title: 'Media response exceeds the harness bound and is rejected',
    phases: phases(['ROUTE_BOUND', 'DISCONNECTED']),
    mediaPage: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      countBucket: 'OVER_BOUND',
      overBound: true,
      hasMore: null,
      timingBucket: '5-15s',
    }),
    error: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      category: 'CAPABILITY_GATE',
      phase: 'ROUTE_BOUND',
      retryable: false,
      requiresUserAction: true,
      supportCode: 'MOCK-MEDIA-OVER-BOUND',
      messageKey: 'mock.media.over_bound',
    }),
    retry: noRetry(),
    userAction: action('WAIT', 'mock.action.contact_support'),
    capability: syntheticCapability('synthetic.media.page'),
  }),

  ROUTE_BOUND_REACHABLE: Object.freeze({
    id: 'ROUTE_BOUND_REACHABLE',
    category: 'REACHABLE',
    synthetic: SYNTHETIC_MODE,
    title: 'Route-bound reachability observed in a synthetic state machine',
    phases: phases([
      'DISCOVERING',
      'PAIRING',
      'SESSION_ESTABLISHED',
      'ASSOCIATING',
      'ROUTE_BOUND',
    ]),
    discovery: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'DISCOVERING',
      discovered: true,
      candidateCountBucket: '1',
      timingBucket: '<5s',
      permissionGranted: true,
    }),
    pairing: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'SESSION_ESTABLISHED',
      pairingOutcome: 'PAIRED',
      sessionState: 'ESTABLISHED',
      timingBucket: '<5s',
    }),
    association: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ASSOCIATING',
      associationState: 'ASSOCIATED',
      timingBucket: '<5s',
    }),
    routeReachability: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      phase: 'ROUTE_BOUND',
      routeBound: true,
      reachable: true,
      statusClass: '2xx',
      timingBucket: '<5s',
      evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    }),
    statusShape: Object.freeze({
      synthetic: SYNTHETIC_MODE,
      fieldShapes: Object.freeze([
        Object.freeze({ name: 'fieldA', type: 'string' }),
        Object.freeze({ name: 'fieldB', type: 'number' }),
        Object.freeze({ name: 'fieldC', type: 'boolean' }),
      ]),
      fieldCount: 3,
      valuesIncluded: false,
    }),
    retry: noRetry(),
    userAction: noAction(),
    capability: syntheticCapability('synthetic.reachability.available'),
  }),
});

/**
 * The public registry. Frozen, keyed by scenario id, and safe to replay in any
 * test because entries contain no time, randomness, or mutable state.
 */
export const SCENARIOS: SyntheticScenarioRegistry = FROZEN_SCENARIOS;

/** Scenario ids in deterministic declaration order. */
export const SCENARIO_ORDER: readonly SyntheticScenarioId[] = Object.freeze(
  Object.keys(SCENARIOS) as SyntheticScenarioId[],
);

/** Look up a scenario by id; returns the shared frozen fixture. */
export function getScenario(id: SyntheticScenarioId): SyntheticScenario {
  return SCENARIOS[id];
}

/** All scenarios in deterministic order. */
export function listScenarios(): readonly SyntheticScenario[] {
  return SCENARIO_ORDER.map(id => SCENARIOS[id]);
}

/**
 * Replay a scenario deterministically. The optional attempt is validated
 * against the bounded-retry policy so a caller can never silently exceed the
 * single permitted retry.
 */
export function replayScenario(
  id: SyntheticScenarioId,
  attempt: number = 0,
): SyntheticScenario {
  const scenario = getScenario(id);
  if (!Number.isInteger(attempt) || attempt < 0) {
    throw new RangeError('attempt must be a non-negative integer');
  }
  if (attempt > scenario.retry.maxAttempts) {
    throw new RangeError(
      `attempt ${attempt} exceeds bounded maximum ${scenario.retry.maxAttempts}`,
    );
  }
  return scenario;
}
