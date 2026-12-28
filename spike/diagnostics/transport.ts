/**
 * Isolated diagnostic transport seam.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * This interface is the single place where a bounded, read-only protocol
 * attempt would enter the harness. The default runtime implementation makes no
 * protocol call at all: `docs/research/ricoh-protocol-feasibility.md` records
 * candidate endpoint names as `COMMUNITY-DOCUMENTED` only, and the physical
 * procedure forbids treating those as an API contract. Until a sanctioned
 * native route-bound transport is wired, every route-dependent operation must
 * return an explicit `ACTION_REQUIRED`/`UNKNOWN` observation rather than a
 * guessed success.
 *
 * This is deliberately not the production `CameraAdapter`. It is disposable
 * spike tooling with no persistence, no retry queue, and no capability model.
 *
 * @format
 */

import type { ErrorClass, StatusClass, TransportPath } from './types';

/** Sanitized result of one reachability probe. */
export interface ReachabilityObservation {
  readonly observed: true;
  readonly routeBound: boolean;
  readonly transport: TransportPath;
  readonly statusClass: StatusClass;
  readonly durationMs: number;
  readonly detail: string;
}

/** Sanitized result of one basic status read. */
export interface StatusObservation {
  readonly observed: true;
  readonly routeBound: boolean;
  readonly transport: TransportPath;
  readonly statusClass: StatusClass;
  readonly durationMs: number;
  /**
   * Raw field values are never retained. The coordinator immediately collapses
   * them to names/types via `sanitizeFieldShape`.
   */
  readonly rawFields: Readonly<Record<string, unknown>>;
}

/** Sanitized result of one bounded media-page request. */
export interface MediaPageObservation {
  readonly observed: true;
  readonly routeBound: boolean;
  readonly transport: TransportPath;
  readonly statusClass: StatusClass;
  readonly durationMs: number;
  readonly requestedMax: number;
  readonly itemCount: number;
  readonly parseable: boolean;
  readonly paginationSignalled: boolean | null;
  /** Raw field values are never retained; only names/types survive. */
  readonly rawItemFields: Readonly<Record<string, unknown>> | null;
}

/** A transport failure that carries no raw message, address, or payload. */
export interface TransportFailure {
  readonly observed: false;
  readonly routeBound: boolean | null;
  readonly transport: TransportPath;
  readonly errorClass: ErrorClass;
  readonly timedOut: boolean;
  readonly detail: string;
}

export type TransportOutcome<T> = T | TransportFailure;

/**
 * Narrow, capability-focused seam. Implementations must return sanitized
 * observations and must never expose raw URLs, headers, bodies, payloads, or
 * identifiers.
 */
export interface DiagnosticTransport {
  readonly id: string;
  readonly description: string;
  /** True only when the implementation can attempt a bound local request. */
  readonly canAttemptLocalRoute: boolean;
  probeReachability(): Promise<TransportOutcome<ReachabilityObservation>>;
  readBasicStatus(): Promise<TransportOutcome<StatusObservation>>;
  listBoundedMediaPage(
    requestedMax: number,
  ): Promise<TransportOutcome<MediaPageObservation>>;
}

/** Construct a sanitized failure value. */
export function transportFailure(
  failure: Omit<TransportFailure, 'observed'>,
): TransportFailure {
  return Object.freeze({ observed: false, ...failure });
}

/**
 * Default runtime transport. It intentionally performs no network or protocol
 * call and reports `ACTION_REQUIRED`-class outcomes. This is the honest state
 * until the physical spike selects a sanctioned route-bound transport.
 */
export function createUnavailableTransport(): DiagnosticTransport {
  const base = {
    observed: false as const,
    routeBound: null,
    transport: 'NONE' as TransportPath,
    errorClass: 'UNKNOWN' as ErrorClass,
    timedOut: false,
  };

  return Object.freeze({
    id: 'unavailable-no-sanctioned-route',
    description:
      'No sanctioned route-bound camera transport is selected. Candidate endpoint names are COMMUNITY-DOCUMENTED only and are not treated as a contract.',
    canAttemptLocalRoute: false,
    async probeReachability(): Promise<
      TransportOutcome<ReachabilityObservation>
    > {
      return transportFailure({
        ...base,
        detail:
          'No route-bound transport is available. Wire a sanctioned native port before recording an observed reachability result.',
      });
    },
    async readBasicStatus(): Promise<TransportOutcome<StatusObservation>> {
      return transportFailure({
        ...base,
        detail:
          'Basic status cannot be requested without a sanctioned route-bound transport.',
      });
    },
    async listBoundedMediaPage(
      requestedMax: number,
    ): Promise<TransportOutcome<MediaPageObservation>> {
      return transportFailure({
        ...base,
        detail: `Bounded media page (max ${requestedMax}) cannot be requested without a sanctioned route-bound transport.`,
      });
    },
  });
}
