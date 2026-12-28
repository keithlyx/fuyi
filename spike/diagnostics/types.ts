/**
 * Diagnostic feasibility-harness contracts.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * These types exist only to support the human-operated physical-camera
 * procedure in `docs/testing/physical-camera-feasibility-spike.md`. They are
 * deliberately not the production `CameraAdapter`, capability model, or
 * durable persistence shapes. Nothing outside `spike/` may import them.
 *
 * Every result is expressed as a bounded outcome plus a route-bound
 * observation. An operation must never report `SUCCESS` without an observed
 * result; that invariant is enforced centrally in `coordinator.ts`.
 *
 * @format
 */

/** Runtime platform the harness is executing on. */
export const PLATFORM_KINDS = ['ANDROID', 'IOS', 'UNKNOWN'] as const;
export type PlatformKind = (typeof PLATFORM_KINDS)[number];

/**
 * Bounded diagnostic operations exposed by the harness. This is the complete
 * surface; the spike must not grow a broad endpoint/feature catalog.
 */
export const OPERATION_IDS = [
  'DISCOVERY_PAIRING',
  'WAKE_HANDOFF',
  'MANUAL_WIFI_FALLBACK',
  'LOCAL_REACHABILITY',
  'BASIC_STATUS',
  'BOUNDED_MEDIA_PAGE',
] as const;
export type OperationId = (typeof OPERATION_IDS)[number];

/**
 * Explicit per-operation outcomes. `SUCCESS` is reserved for an observed,
 * route-bound result; all other values are honest non-success states.
 */
export const OPERATION_OUTCOMES = [
  'SUCCESS',
  'PARTIAL',
  'UNKNOWN',
  'ACTION_REQUIRED',
  'NOT_RUN',
  'ERROR',
] as const;
export type OperationOutcome = (typeof OPERATION_OUTCOMES)[number];

/** Repository evidence vocabulary, kept independent from capability status. */
export const EVIDENCE_QUALITIES = [
  'OFFICIAL',
  'SOURCE-VERIFIED',
  'COMMUNITY-DOCUMENTED',
  'HARDWARE-VERIFIED',
  'INFERRED',
  'UNKNOWN',
] as const;
export type EvidenceQuality = (typeof EVIDENCE_QUALITIES)[number];

/** Which transport path produced an observation, if any. */
export const TRANSPORT_PATHS = [
  'BLE',
  'LOCAL_WIFI_AUTO',
  'LOCAL_WIFI_MANUAL',
  'LOCAL_WIFI_UNBOUND',
  'NONE',
] as const;
export type TransportPath = (typeof TRANSPORT_PATHS)[number];

/** Response status class only; raw status codes stay inside an adapter. */
export const STATUS_CLASSES = [
  '2xx',
  '4xx',
  '5xx',
  'TIMEOUT',
  'UNKNOWN',
] as const;
export type StatusClass = (typeof STATUS_CLASSES)[number];

/** Coarse timing buckets used by the procedure; no precise durations. */
export const TIMING_BUCKETS = [
  '<5s',
  '5-15s',
  '>15s',
  'TIMEOUT',
  'UNKNOWN',
] as const;
export type TimingBucket = (typeof TIMING_BUCKETS)[number];

/** Coarse media count buckets used by the procedure. */
export const COUNT_BUCKETS = ['0', '1-5', '6-20', '>20', 'UNKNOWN'] as const;
export type CountBucket = (typeof COUNT_BUCKETS)[number];

/** Normalized, non-identifying error classes. */
export const ERROR_CLASSES = [
  'TIMEOUT',
  'CONNECTION_REFUSED',
  'NETWORK_UNREACHABLE',
  'TLS_ERROR',
  'PARSE_ERROR',
  'PERMISSION_DENIED',
  'CANCELLED',
  'UNKNOWN',
] as const;
export type ErrorClass = (typeof ERROR_CLASSES)[number];

/** A redacted field descriptor: names and types only, never values. */
export interface FieldShape {
  readonly name: string;
  readonly type: string;
}

/**
 * A single sanitized operation observation. Only abstract counts, status
 * classes, timing buckets, field names/types, and redacted error classes are
 * permitted here.
 */
export interface OperationObservation {
  /** True only when a real result was observed. */
  readonly observed: boolean;
  readonly transport: TransportPath;
  /** True when the request was provably bound to the camera-local route. */
  readonly routeBound: boolean | null;
  readonly statusClass: StatusClass;
  readonly timingBucket: TimingBucket;
  readonly errorClass: ErrorClass | null;
  readonly evidenceQuality: EvidenceQuality;
  /** Short, already-sanitized description. */
  readonly detail: string;
  readonly fields?: readonly FieldShape[];
  readonly countBucket?: CountBucket;
  readonly paginationSignalled?: boolean | null;
  /** True when a media page exceeded the harness bound (defensive indicator). */
  readonly boundExceeded?: boolean;
}

/** A single sanitized, step-level diagnostic result. */
export interface DiagnosticStep {
  readonly id: OperationId;
  readonly title: string;
  readonly platform: PlatformKind;
  readonly outcome: OperationOutcome;
  /** Why this exact outcome was assigned. Never empty. */
  readonly reason: string;
  /** Operator guidance, present for ACTION_REQUIRED and ERROR. */
  readonly operatorAction: string | null;
  readonly observation: OperationObservation | null;
  /** True when the coordinator had to downgrade a claimed success. */
  readonly downgradedFromSuccess: boolean;
}

/** Sanitized privacy checklist attached to every run record. */
export interface PrivacyChecklist {
  readonly prohibitedDataIncluded: 'NO' | 'YES';
  readonly credentialsCollected: 'NO' | 'YES';
  readonly photographsShared: 'NO' | 'YES';
  readonly gpsShared: 'NO' | 'YES';
  readonly serialsMacsSsidsShared: 'NO' | 'YES';
  readonly prohibitedFindings: readonly string[];
}

/** The full sanitized run record produced by one harness session. */
export interface DiagnosticRunRecord {
  readonly schemaVersion: 1;
  /** Opaque locally generated run reference; never a hardware identifier. */
  readonly runId: string;
  /** Calendar date in `YYYY-MM-DD`; no precise timestamps are retained. */
  readonly recordedOn: string;
  readonly platform: PlatformKind;
  readonly buildIdentity: BuildIdentity;
  readonly steps: readonly DiagnosticStep[];
  readonly privacy: PrivacyChecklist;
}

/**
 * Build identity fields required by the procedure before a run may execute:
 * commit SHA, application version, and build number. `channel` is optional
 * context and is not a required-execution field.
 */
export const BUILD_IDENTITY_FIELDS = ['commitSha', 'version', 'build'] as const;
export type BuildIdentityField = (typeof BUILD_IDENTITY_FIELDS)[number];

/** Raw, possibly incomplete identity supplied by the build. */
export interface BuildIdentityInput {
  readonly commitSha?: string | null;
  readonly version?: string | null;
  readonly build?: string | null;
  readonly channel?: string | null;
}

/**
 * Resolved build identity. A missing identity is represented explicitly and
 * never filled from memory, a placeholder, or an invented commit SHA.
 */
export type BuildIdentity =
  | {
      readonly status: 'PRESENT';
      readonly commitSha: string;
      readonly version: string;
      readonly build: string;
      readonly channel: string | null;
    }
  | {
      readonly status: 'MISSING';
      readonly missing: readonly BuildIdentityField[];
      readonly supplied: BuildIdentityInput;
    };

/** Static description of one bounded operation. */
export interface OperationDescriptor {
  readonly id: OperationId;
  readonly title: string;
  readonly purpose: string;
  /** True when the operation depends on a live local route observation. */
  readonly requiresLocalRoute: boolean;
}
