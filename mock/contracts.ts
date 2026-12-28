/**
 * Protocol-agnostic synthetic contracts for the mock-only rehearsal track.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * These types exist only to exercise generic connection, media-bound, and
 * error-handling boundaries while physical hardware is unavailable. They are
 * deliberately not the production camera adapter, capability model, or
 * persistence contract. Nothing outside `mock/` may import them, and no value
 * here is Ricoh protocol evidence.
 *
 * Every record carries an explicit `synthetic` marker, and every capability
 * envelope keeps `capabilityStatus` and `evidenceQuality` separate and at
 * `UNKNOWN`. A synthetic observation never updates the capability matrix and
 * never claims `SUPPORTED` or `HARDWARE-VERIFIED`.
 *
 * @format
 */

/** Explicit provenance marker required on every synthetic record. */
export const SYNTHETIC_MODE = 'SYNTHETIC_ONLY' as const;
export type SyntheticMode = typeof SYNTHETIC_MODE;

/**
 * Coarse timing buckets. Precise durations are never retained because they
 * would leak environment detail and are not meaningful without hardware.
 */
export const TIMING_BUCKETS = [
  '<5s',
  '5-15s',
  '>15s',
  'TIMEOUT',
  'UNKNOWN',
] as const;
export type TimingBucket = (typeof TIMING_BUCKETS)[number];

/** Response status class only; raw status codes are never stored. */
export const STATUS_CLASSES = [
  '2xx',
  '4xx',
  '5xx',
  'TIMEOUT',
  'UNKNOWN',
] as const;
export type StatusClass = (typeof STATUS_CLASSES)[number];

/** Coarse candidate counts observed during discovery. */
export const CANDIDATE_COUNT_BUCKETS = ['0', '1', '2+', 'UNKNOWN'] as const;
export type CandidateCountBucket = (typeof CANDIDATE_COUNT_BUCKETS)[number];

/** Bounded media-page count buckets, including the over-bound case. */
export const MEDIA_COUNT_BUCKETS = [
  '0',
  '1-5',
  'OVER_BOUND',
  'UNKNOWN',
] as const;
export type MediaCountBucket = (typeof MEDIA_COUNT_BUCKETS)[number];

/**
 * Abstract connection phases. These are capability-neutral state names, not
 * transport or endpoint identifiers.
 */
export const CONNECTION_PHASES = [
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
] as const;
export type ConnectionPhase = (typeof CONNECTION_PHASES)[number];

/** Normalized, non-identifying error categories. */
export const ERROR_CATEGORIES = [
  'PERMISSION',
  'DISCOVERY',
  'PAIRING',
  'SLEEP',
  'ASSOCIATION',
  'ROUTE',
  'REACHABILITY',
  'SCHEMA',
  'CAPABILITY_GATE',
  'TIMEOUT',
  'USER_CANCELLED',
  'PROCESS_INTERRUPTED',
  'UNKNOWN',
] as const;
export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

/** Abstract pairing outcome; never a protocol-level result code. */
export const PAIRING_OUTCOMES = [
  'PAIRED',
  'FAILED',
  'CANCELLED',
  'UNKNOWN',
] as const;
export type PairingOutcome = (typeof PAIRING_OUTCOMES)[number];

/** Abstract session state, separate from pairing success. */
export const SESSION_STATES = [
  'ESTABLISHED',
  'NOT_ESTABLISHED',
  'UNKNOWN',
] as const;
export type SessionState = (typeof SESSION_STATES)[number];

/** Abstract network-association state, separate from reachability. */
export const ASSOCIATION_STATES = [
  'ASSOCIATED',
  'NOT_ASSOCIATED',
  'MANUAL_REQUIRED',
  'UNKNOWN',
] as const;
export type AssociationState = (typeof ASSOCIATION_STATES)[number];

/** Actionable user states; never a generic "something failed" message. */
export const USER_ACTION_KINDS = [
  'NONE',
  'GRANT_PERMISSION',
  'ENABLE_CAMERA_WIFI',
  'OPEN_DEVICE_SETTINGS',
  'RETRY',
  'WAIT',
  'UNKNOWN',
] as const;
export type UserActionKind = (typeof USER_ACTION_KINDS)[number];

/** Capability status vocabulary, kept separate from evidence quality. */
export const CAPABILITY_STATUSES = [
  'SUPPORTED',
  'PARTIAL',
  'UNSUPPORTED',
  'UNKNOWN',
] as const;
export type CapabilityStatus = (typeof CAPABILITY_STATUSES)[number];

/** Evidence-quality vocabulary, kept separate from capability status. */
export const EVIDENCE_QUALITIES = [
  'OFFICIAL',
  'SOURCE-VERIFIED',
  'COMMUNITY-DOCUMENTED',
  'HARDWARE-VERIFIED',
  'INFERRED',
  'UNKNOWN',
] as const;
export type EvidenceQuality = (typeof EVIDENCE_QUALITIES)[number];

/** The only capability state any synthetic record may advertise. */
export const SYNTHETIC_CAPABILITY_STATUS: CapabilityStatus = 'UNKNOWN';

/** The only evidence quality any synthetic record may advertise. */
export const SYNTHETIC_EVIDENCE_QUALITY: EvidenceQuality = 'UNKNOWN';

/** Maximum bounded retry attempts allowed in the synthetic track. */
export const MOCK_MAX_ATTEMPTS = 1;

/** A redacted field descriptor: a placeholder name and its type, no value. */
export interface FieldShape {
  readonly name: string;
  readonly type: string;
}

/** Bounded retry accounting; proves recovery never loops indefinitely. */
export interface BoundedRetryObservation {
  readonly attemptsUsed: number;
  readonly maxAttempts: number;
  readonly bounded: boolean;
  /** True when exactly one deterministic retry is planned. */
  readonly retryPlanned: boolean;
}

/** Actionable recovery guidance expressed without protocol detail. */
export interface UserActionObservation {
  readonly required: boolean;
  readonly kind: UserActionKind;
  /** Stable message identifier, never a raw or formatted message. */
  readonly messageKey: string;
}

/** Discovery/candidate observation: counts and timing only. */
export interface DiscoveryObservation {
  readonly synthetic: SyntheticMode;
  readonly phase: 'DISCOVERING';
  readonly discovered: boolean;
  readonly candidateCountBucket: CandidateCountBucket;
  readonly timingBucket: TimingBucket;
  readonly permissionGranted: boolean;
}

/** Pairing/session observation: outcomes only, no handles or addresses. */
export interface PairingObservation {
  readonly synthetic: SyntheticMode;
  readonly phase: 'PAIRING' | 'SESSION_ESTABLISHED';
  readonly pairingOutcome: PairingOutcome;
  readonly sessionState: SessionState;
  readonly timingBucket: TimingBucket;
}

/**
 * WiFi-association observation. Association success deliberately carries no
 * reachability claim; that is expressed separately.
 */
export interface AssociationObservation {
  readonly synthetic: SyntheticMode;
  readonly phase: 'ASSOCIATING';
  readonly associationState: AssociationState;
  readonly timingBucket: TimingBucket;
}

/**
 * Route-bound reachability observation. `reachable` is a synthetic state-machine
 * fact and is always paired with `evidenceQuality: 'UNKNOWN'`.
 */
export interface RouteReachabilityObservation {
  readonly synthetic: SyntheticMode;
  readonly phase: 'ROUTE_BOUND';
  readonly routeBound: boolean;
  readonly reachable: boolean;
  readonly statusClass: StatusClass;
  readonly timingBucket: TimingBucket;
  readonly evidenceQuality: EvidenceQuality;
}

/** Redacted status shape: field placeholders and types, never values. */
export interface RedactedStatusShape {
  readonly synthetic: SyntheticMode;
  readonly fieldShapes: readonly FieldShape[];
  readonly fieldCount: number;
  readonly valuesIncluded: false;
}

/** Bounded media-page metadata: counts, buckets, and timing only. */
export interface BoundedMediaPageMetadata {
  readonly synthetic: SyntheticMode;
  readonly countBucket: MediaCountBucket;
  readonly overBound: boolean;
  readonly hasMore: boolean | null;
  readonly timingBucket: TimingBucket;
}

/** Normalized error with retryability, user action, and a safe support code. */
export interface NormalizedError {
  readonly synthetic: SyntheticMode;
  readonly category: ErrorCategory;
  readonly phase: ConnectionPhase;
  readonly retryable: boolean;
  readonly requiresUserAction: boolean;
  /** Stable, non-identifying reference safe to show or log. */
  readonly supportCode: string;
  /** Stable message identifier, never a raw error string. */
  readonly messageKey: string;
}

/**
 * Capability/evidence envelope. Both axes are separate fields and are always
 * `UNKNOWN` for synthetic records.
 */
export interface CapabilityEnvelope {
  readonly synthetic: SyntheticMode;
  readonly capabilityStatus: CapabilityStatus;
  readonly evidenceQuality: EvidenceQuality;
  /** Abstract capability key; never a camera model or endpoint name. */
  readonly capabilityKey: string;
}

/** Coarse category used to group scenarios for coverage checks. */
export const SCENARIO_CATEGORIES = [
  'DISCONNECTED',
  'TIMEOUT',
  'PERMISSION',
  'UNREACHABLE',
  'ACTION_REQUIRED',
  'RECOVERY',
  'MALFORMED',
  'CANCELLED',
  'INTERRUPTED',
  'MEDIA_BOUNDS',
  'REACHABLE',
] as const;
export type ScenarioCategory = (typeof SCENARIO_CATEGORIES)[number];

/** Stable scenario identifiers; the registry must cover each exactly once. */
export const SCENARIO_IDS = [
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
  'MEDIA_PAGE_EMPTY',
  'MEDIA_PAGE_SMALL',
  'MEDIA_PAGE_OVER_BOUND',
  'ROUTE_BOUND_REACHABLE',
] as const;
export type SyntheticScenarioId = (typeof SCENARIO_IDS)[number];

/** One deterministic, fully synthetic scenario fixture. */
export interface SyntheticScenario {
  readonly id: SyntheticScenarioId;
  readonly category: ScenarioCategory;
  readonly synthetic: SyntheticMode;
  readonly title: string;
  readonly phases: readonly ConnectionPhase[];
  readonly discovery?: DiscoveryObservation;
  readonly pairing?: PairingObservation;
  readonly association?: AssociationObservation;
  readonly routeReachability?: RouteReachabilityObservation;
  readonly statusShape?: RedactedStatusShape;
  readonly mediaPage?: BoundedMediaPageMetadata;
  readonly error?: NormalizedError;
  readonly retry: BoundedRetryObservation;
  readonly userAction: UserActionObservation;
  readonly capability: CapabilityEnvelope;
}

/** The frozen, deterministically ordered synthetic scenario registry. */
export type SyntheticScenarioRegistry = {
  readonly [Id in SyntheticScenarioId]: SyntheticScenario;
};
