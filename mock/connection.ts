/**
 * Deterministic synthetic connection/recovery coordinator.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * This module turns the frozen `RICOH-MOCK-001` scenario registry into explicit
 * detailed phases plus simplified user states. It is a pure function of a
 * scenario id and optional control signals: no timers, randomness, I/O, network,
 * persistence, native code, or production import exists here. It is NOT a camera
 * emulator and never claims camera reachability or support.
 *
 * Replay invariants:
 *
 * - every record carries the `SYNTHETIC_ONLY` marker;
 * - capability status and evidence quality are forced to `UNKNOWN`;
 * - association/configuration is reported separately from route-bound
 *   observation, so neither pairing nor association alone yields a connected
 *   synthetic state;
 * - a connected synthetic state requires a route-bound fixture observation whose
 *   `reachable` flag is true, and even then it stays `UNKNOWN` / synthetic;
 * - retry is bounded by `MOCK_MAX_ATTEMPTS` and cancellation/interruption can
 *   never extend a replay beyond its original phase path plus one control step.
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
  type ErrorCategory,
  type EvidenceQuality,
  type FieldShape,
  type ScenarioCategory,
  type SyntheticScenario,
  type SyntheticMode,
  type SyntheticScenarioId,
  type UserActionKind,
  type UserActionObservation,
} from './contracts';
import {
  findProhibitedPatterns,
  findProtocolTerms,
  redactSyntheticText,
} from './privacy';
import { getScenario, listScenarios } from './scenarios';

/**
 * User-facing simplified states. `Connected (synthetic)` is deliberately named
 * so no reader can mistake a fixture result for real camera reachability.
 */
export const USER_STATES = [
  'Disconnected',
  'Connecting',
  'Connected (synthetic)',
  'Recovering',
  'Action required',
  'Error',
] as const;
export type UserState = (typeof USER_STATES)[number];

/**
 * Detailed synthetic phases. These are capability-neutral engineering labels,
 * never transport, endpoint, or protocol identifiers.
 */
export const DETAILED_PHASES = [
  'IDLE',
  'DISCOVERY',
  'ASSOCIATION',
  'SYNTHETIC_SESSION_ESTABLISHED',
  'ROUTE_OBSERVATION',
  'RECOVERY',
  'ACTION_REQUIRED',
  'CANCELLED',
  'INTERRUPTED',
  'ERROR',
  'UNKNOWN',
] as const;
export type DetailedPhase = (typeof DETAILED_PHASES)[number];

/** Bounded outcome vocabulary for a completed synthetic replay. */
export const CONNECTION_OUTCOMES = [
  'COMPLETED',
  'SYNTHETIC_REACHABLE',
  'ACTION_REQUIRED',
  'CANCELLED',
  'INTERRUPTED',
  'FAILED',
] as const;
export type ConnectionOutcome = (typeof CONNECTION_OUTCOMES)[number];

/** Explicit, sanitized reasons for why a replay stopped. */
export const CONNECTION_STOP_REASONS = [
  'COMPLETED',
  'ACTION_REQUIRED',
  'CANCELLED',
  'INTERRUPTED',
  'MALFORMED',
  'TERMINAL',
  'RETRY_EXHAUSTED',
] as const;
export type ConnectionStopReason = (typeof CONNECTION_STOP_REASONS)[number];

/** Copied, sanitized error detail; never a raw or formatted error string. */
export interface SyntheticErrorObservation {
  readonly synthetic: SyntheticMode;
  readonly category: ErrorCategory;
  readonly phase: ConnectionPhase;
  readonly retryable: boolean;
  readonly requiresUserAction: boolean;
  readonly supportCode: string;
  readonly messageKey: string;
}

/** Redacted status field shape carried through a route observation. */
export interface SyntheticStatusShapeObservation {
  readonly synthetic: SyntheticMode;
  readonly fieldShapes: readonly FieldShape[];
  readonly fieldCount: number;
  readonly valuesIncluded: false;
}

/** One deterministic step in a synthetic replay. */
export interface SyntheticConnectionStep {
  readonly synthetic: SyntheticMode;
  readonly index: number;
  readonly phase: DetailedPhase;
  readonly sourcePhase: ConnectionPhase;
  readonly userState: UserState;
  readonly retryable: boolean;
  readonly requiresUserAction: boolean;
  readonly actionKind: UserActionKind;
  readonly messageKey: string;
  readonly supportCode: string | null;
  readonly evidenceQuality: EvidenceQuality;
  /** True only when an association/configuration observation is present. */
  readonly associationObserved: boolean;
  /** True only when a route-bound observation is present. */
  readonly routeReachabilityObserved: boolean;
  /** True for the single final step of a replay. */
  readonly terminal: boolean;
  readonly error: SyntheticErrorObservation | null;
  readonly statusShape: SyntheticStatusShapeObservation | null;
}

/** The full sanitized result of one synthetic replay. */
export interface SyntheticConnectionResult {
  readonly synthetic: SyntheticMode;
  readonly scenarioId: SyntheticScenarioId;
  readonly category: ScenarioCategory;
  readonly finalPhase: DetailedPhase;
  readonly finalUserState: UserState;
  readonly stopReason: ConnectionStopReason;
  readonly outcome: ConnectionOutcome;
  readonly steps: readonly SyntheticConnectionStep[];
  readonly retry: BoundedRetryObservation;
  readonly bounded: true;
  readonly terminal: boolean;
  readonly actionRequired: boolean;
  readonly reachable: boolean;
  readonly capability: CapabilityEnvelope;
  readonly userAction: UserActionObservation;
  readonly evidenceQuality: EvidenceQuality;
}

/** A replay plus deterministic control-signal accounting. */
export interface SyntheticConnectionRun {
  readonly synthetic: SyntheticMode;
  readonly result: SyntheticConnectionResult;
  readonly cancelledAtStep: number | null;
  readonly interruptedAtStep: number | null;
  readonly ignoredCancelAttempts: number;
  readonly ignoredInterruptAttempts: number;
}

/** Optional deterministic control signals. Both are bounded to one step. */
export interface SyntheticConnectionOptions {
  /** Append a bounded `CANCELLED` control step after this source phase. */
  readonly cancelAfterPhase?: ConnectionPhase;
  /** Append a bounded `INTERRUPTED` control step after this source phase. */
  readonly interruptAfterPhase?: ConnectionPhase;
}

/** Map a contract phase onto a detailed synthetic phase. */
export function connectionPhaseToDetailedPhase(
  phase: ConnectionPhase,
): DetailedPhase {
  switch (phase) {
    case 'DISCONNECTED':
      return 'IDLE';
    case 'DISCOVERING':
      return 'DISCOVERY';
    case 'PAIRING':
      return 'ASSOCIATION';
    case 'SESSION_ESTABLISHED':
      return 'SYNTHETIC_SESSION_ESTABLISHED';
    case 'ASSOCIATING':
      return 'ASSOCIATION';
    case 'ROUTE_BOUND':
      return 'ROUTE_OBSERVATION';
    case 'RECOVERING':
      return 'RECOVERY';
    case 'ACTION_REQUIRED':
      return 'ACTION_REQUIRED';
    case 'CANCELLED':
      return 'CANCELLED';
    case 'INTERRUPTED':
      return 'INTERRUPTED';
    case 'UNKNOWN':
      return 'UNKNOWN';
    default: {
      const exhaustive: never = phase;
      return exhaustive;
    }
  }
}

/** Base simplified user state for a detailed phase. */
export function detailedPhaseToUserState(phase: DetailedPhase): UserState {
  switch (phase) {
    case 'IDLE':
      return 'Disconnected';
    case 'DISCOVERY':
    case 'ASSOCIATION':
    case 'SYNTHETIC_SESSION_ESTABLISHED':
    case 'ROUTE_OBSERVATION':
      return 'Connecting';
    case 'RECOVERY':
      return 'Recovering';
    case 'ACTION_REQUIRED':
      return 'Action required';
    case 'CANCELLED':
    case 'INTERRUPTED':
      return 'Disconnected';
    case 'ERROR':
      return 'Error';
    case 'UNKNOWN':
      return 'Disconnected';
    default: {
      const exhaustive: never = phase;
      return exhaustive;
    }
  }
}

function toErrorObservation(
  scenario: SyntheticScenario,
): SyntheticErrorObservation | null {
  const error = scenario.error;
  if (error === undefined) {
    return null;
  }
  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    category: error.category,
    phase: error.phase,
    retryable: error.retryable,
    requiresUserAction: error.requiresUserAction,
    supportCode: error.supportCode,
    messageKey: error.messageKey,
  });
}

function toStatusShapeObservation(
  scenario: SyntheticScenario,
): SyntheticStatusShapeObservation | null {
  const shape = scenario.statusShape;
  if (shape === undefined) {
    return null;
  }
  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    fieldShapes: Object.freeze(shape.fieldShapes.map(field => ({ ...field }))),
    fieldCount: shape.fieldCount,
    valuesIncluded: false,
  });
}

/**
 * Build one detail step. Error classification is only applied on the phase the
 * scenario names as its error phase, so no failure is inferred for a phase the
 * fixture did not report.
 */
function buildDetailStep(
  scenario: SyntheticScenario,
  sourcePhase: ConnectionPhase,
  index: number,
): SyntheticConnectionStep {
  const detailedPhase = connectionPhaseToDetailedPhase(sourcePhase);
  const error = scenario.error;
  const isErrorPhase = error !== undefined && error.phase === sourcePhase;
  const routeReachabilityObserved =
    scenario.routeReachability !== undefined && sourcePhase === 'ROUTE_BOUND';
  const associationObserved =
    scenario.association !== undefined && sourcePhase === 'ASSOCIATING';
  const reachable =
    routeReachabilityObserved && scenario.routeReachability?.reachable === true;
  const userState: UserState =
    reachable && detailedPhase === 'ROUTE_OBSERVATION'
      ? 'Connected (synthetic)'
      : detailedPhaseToUserState(detailedPhase);

  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    index,
    phase: detailedPhase,
    sourcePhase,
    userState,
    retryable: isErrorPhase ? error.retryable : false,
    requiresUserAction: isErrorPhase ? error.requiresUserAction : false,
    actionKind:
      isErrorPhase && error.requiresUserAction
        ? scenario.userAction.kind
        : 'NONE',
    messageKey: isErrorPhase ? error.messageKey : 'mock.connection.phase',
    supportCode: isErrorPhase ? error.supportCode : null,
    evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    associationObserved,
    routeReachabilityObserved,
    terminal: false,
    error: isErrorPhase ? toErrorObservation(scenario) : null,
    statusShape: routeReachabilityObserved
      ? toStatusShapeObservation(scenario)
      : null,
  });
}

/** Build the single bounded control step appended by cancellation/interruption. */
function buildControlStep(
  phase: 'CANCELLED' | 'INTERRUPTED',
  index: number,
): SyntheticConnectionStep {
  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    index,
    phase,
    sourcePhase: phase,
    userState: 'Disconnected',
    retryable: false,
    requiresUserAction: false,
    actionKind: 'NONE',
    messageKey:
      phase === 'CANCELLED'
        ? 'mock.control.cancelled'
        : 'mock.control.interrupted',
    supportCode: null,
    evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    associationObserved: false,
    routeReachabilityObserved: false,
    terminal: true,
    error: null,
    statusShape: null,
  });
}

function deriveStopReason(
  scenario: SyntheticScenario,
  terminatedReason: ConnectionStopReason | null,
  reachable: boolean,
): ConnectionStopReason {
  if (terminatedReason !== null) {
    return terminatedReason;
  }
  if (scenario.phases.includes('CANCELLED')) {
    return 'CANCELLED';
  }
  if (scenario.phases.includes('INTERRUPTED')) {
    return 'INTERRUPTED';
  }
  const error = scenario.error;
  if (error === undefined) {
    return 'COMPLETED';
  }
  if (error.category === 'SCHEMA') {
    return 'MALFORMED';
  }
  if (scenario.phases[scenario.phases.length - 1] === 'ACTION_REQUIRED') {
    return 'ACTION_REQUIRED';
  }
  if (reachable) {
    // A bounded retry that ends in an observed synthetic reachability is a
    // completed recovery, not an exhausted one.
    return 'COMPLETED';
  }
  if (scenario.retry.retryPlanned) {
    return 'RETRY_EXHAUSTED';
  }
  if (error.requiresUserAction) {
    return 'ACTION_REQUIRED';
  }
  return 'TERMINAL';
}

function deriveOutcome(
  stopReason: ConnectionStopReason,
  finalUserState: UserState,
  reachable: boolean,
): ConnectionOutcome {
  if (stopReason === 'CANCELLED') {
    return 'CANCELLED';
  }
  if (stopReason === 'INTERRUPTED') {
    return 'INTERRUPTED';
  }
  if (stopReason === 'COMPLETED') {
    return reachable ? 'SYNTHETIC_REACHABLE' : 'COMPLETED';
  }
  if (finalUserState === 'Action required') {
    return 'ACTION_REQUIRED';
  }
  if (reachable) {
    return 'SYNTHETIC_REACHABLE';
  }
  return 'FAILED';
}

/** Force the synthetic envelope so no caller can leak a support claim. */
function syntheticCapabilityEnvelope(
  scenario: SyntheticScenario,
): CapabilityEnvelope {
  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    capabilityStatus: SYNTHETIC_CAPABILITY_STATUS,
    evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
    capabilityKey: redactSyntheticText(scenario.capability.capabilityKey),
  });
}

/**
 * Replay one scenario deterministically. Cancellation and interruption are
 * bounded: each can append at most one control step after a matching source
 * phase, and a signal that targets only the final phase is recorded as ignored
 * rather than extending the replay.
 */
export function runScenario(
  id: SyntheticScenarioId,
  options: SyntheticConnectionOptions = {},
): SyntheticConnectionRun {
  const scenario = getScenario(id);
  if (scenario.retry.maxAttempts > MOCK_MAX_ATTEMPTS) {
    throw new RangeError(
      `scenario ${scenario.id} exceeds the bounded retry maximum`,
    );
  }

  const steps: SyntheticConnectionStep[] = [];
  let cancelledAtStep: number | null = null;
  let interruptedAtStep: number | null = null;
  let ignoredCancelAttempts = 0;
  let ignoredInterruptAttempts = 0;
  let terminatedReason: ConnectionStopReason | null = null;
  let reachableObserved = false;

  for (let index = 0; index < scenario.phases.length; index += 1) {
    const sourcePhase = scenario.phases[index];
    const isLastSourcePhase = index === scenario.phases.length - 1;
    const detailStep = buildDetailStep(scenario, sourcePhase, steps.length);
    if (detailStep.routeReachabilityObserved) {
      reachableObserved = true;
    }
    steps.push(detailStep);

    if (terminatedReason === null && options.cancelAfterPhase === sourcePhase) {
      if (isLastSourcePhase) {
        ignoredCancelAttempts += 1;
      } else {
        cancelledAtStep = steps.length;
        steps.push(buildControlStep('CANCELLED', steps.length));
        terminatedReason = 'CANCELLED';
      }
    }

    if (
      terminatedReason === null &&
      options.interruptAfterPhase === sourcePhase
    ) {
      if (isLastSourcePhase) {
        ignoredInterruptAttempts += 1;
      } else {
        interruptedAtStep = steps.length;
        steps.push(buildControlStep('INTERRUPTED', steps.length));
        terminatedReason = 'INTERRUPTED';
      }
    }

    if (terminatedReason !== null) {
      break;
    }
  }

  const reachable =
    reachableObserved && scenario.routeReachability?.reachable === true;
  const stopReason = deriveStopReason(scenario, terminatedReason, reachable);
  let finalUserState = steps[steps.length - 1].userState;

  // A terminal/malformed/exhausted replay is only "Action required" when the
  // fixture supplies a safe user action; otherwise it is honestly an error. A
  // stop reason that is itself actionable always surfaces the action.
  if (
    stopReason === 'TERMINAL' ||
    stopReason === 'MALFORMED' ||
    stopReason === 'RETRY_EXHAUSTED' ||
    stopReason === 'ACTION_REQUIRED'
  ) {
    finalUserState = scenario.userAction.required ? 'Action required' : 'Error';
  }

  const lastIndex = steps.length - 1;
  const actionRequired = finalUserState === 'Action required';
  steps[lastIndex] = Object.freeze({
    ...steps[lastIndex],
    userState: finalUserState,
    terminal: true,
  });

  const terminal =
    actionRequired ||
    finalUserState === 'Error' ||
    stopReason === 'CANCELLED' ||
    stopReason === 'INTERRUPTED';

  const result: SyntheticConnectionResult = Object.freeze({
    synthetic: SYNTHETIC_MODE,
    scenarioId: scenario.id,
    category: scenario.category,
    finalPhase: steps[lastIndex].phase,
    finalUserState,
    stopReason,
    outcome: deriveOutcome(stopReason, finalUserState, reachable),
    steps: Object.freeze(steps),
    retry: scenario.retry,
    bounded: true,
    terminal,
    actionRequired: finalUserState === 'Action required',
    reachable,
    capability: syntheticCapabilityEnvelope(scenario),
    userAction: scenario.userAction,
    evidenceQuality: SYNTHETIC_EVIDENCE_QUALITY,
  });

  return Object.freeze({
    synthetic: SYNTHETIC_MODE,
    result,
    cancelledAtStep,
    interruptedAtStep,
    ignoredCancelAttempts,
    ignoredInterruptAttempts,
  });
}

/** Replay every registry scenario in deterministic declaration order. */
export function runAllScenarios(): readonly SyntheticConnectionRun[] {
  return Object.freeze(
    listScenarios().map(scenario => runScenario(scenario.id)),
  );
}

/** Claim rules that a synthetic result must never violate. */
const UNSUPPORTED_CLAIM_RULES: readonly { id: string; pattern: RegExp }[] = [
  {
    id: 'capability-status',
    pattern: /"capabilityStatus":"(?:SUPPORTED|PARTIAL|UNSUPPORTED)"/g,
  },
  {
    id: 'evidence-quality',
    pattern:
      /"evidenceQuality":"(?:OFFICIAL|SOURCE-VERIFIED|COMMUNITY-DOCUMENTED|HARDWARE-VERIFIED|INFERRED)"/g,
  },
  { id: 'hardware-verified-token', pattern: /HARDWARE-VERIFIED/g },
  { id: 'supported-token', pattern: /"SUPPORTED"/g },
];

/**
 * Find support/hardware claims or a missing synthetic marker in serialized text.
 * Exported so tests and reviewers can assert the boundary directly.
 */
export function findSyntheticClaimViolations(
  serialized: string,
): readonly string[] {
  const findings: string[] = [];
  if (!serialized.includes('"synthetic":"SYNTHETIC_ONLY"')) {
    findings.push('missing-synthetic-marker');
  }
  for (const rule of UNSUPPORTED_CLAIM_RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(serialized)) {
      findings.push(`unsupported-claim:${rule.id}`);
    }
  }
  return findings;
}

/** Thrown when a synthetic connection result violates its output boundary. */
export class SyntheticConnectionBoundaryError extends Error {
  readonly findings: readonly string[];

  constructor(findings: readonly string[]) {
    super(`Synthetic connection boundary violation: ${findings.join(', ')}`);
    this.name = 'SyntheticConnectionBoundaryError';
    this.findings = findings;
  }
}

/**
 * Serialize a replay after failing closed on prohibited data, protocol terms,
 * missing synthetic markers, or any support/evidence claim.
 */
export function serializeSyntheticConnectionResult(
  run: SyntheticConnectionRun,
): string {
  const serialized = JSON.stringify(run);
  const findings = [
    ...findProhibitedPatterns(serialized),
    ...findProtocolTerms(serialized).map(term => `protocol-term:${term}`),
    ...findSyntheticClaimViolations(serialized),
  ];
  if (findings.length > 0) {
    throw new SyntheticConnectionBoundaryError(findings);
  }
  return serialized;
}
