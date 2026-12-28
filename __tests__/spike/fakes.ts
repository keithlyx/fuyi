/**
 * Deterministic test doubles for the diagnostic harness coordinator.
 *
 * These fakes return only sanitized observations, mirroring the real transport
 * seam. They let tests drive every branch — observed route-bound success, an
 * unbound response, a timeout, an unparseable page, and an over-bound page —
 * without any network, device, or hardware access.
 *
 * @format
 */

import type {
  DiagnosticTransport,
  MediaPageObservation,
  ReachabilityObservation,
  StatusObservation,
  TransportOutcome,
} from '../../spike/diagnostics/transport';
import { transportFailure } from '../../spike/diagnostics/transport';

export interface FakeTransportBehavior {
  readonly reachability?: TransportOutcome<ReachabilityObservation>;
  readonly status?: TransportOutcome<StatusObservation>;
  readonly media?: TransportOutcome<MediaPageObservation>;
}

/** Build a transport whose every method returns a caller-supplied outcome. */
export function createFakeTransport(
  behavior: FakeTransportBehavior,
): DiagnosticTransport {
  const fallback = transportFailure({
    routeBound: null,
    transport: 'NONE',
    errorClass: 'UNKNOWN',
    timedOut: false,
    detail: 'No fake behaviour supplied.',
  });
  return Object.freeze({
    id: 'test-fake',
    description: 'Deterministic test transport; performs no real request.',
    canAttemptLocalRoute: true,
    async probeReachability() {
      return behavior.reachability ?? fallback;
    },
    async readBasicStatus() {
      return behavior.status ?? fallback;
    },
    async listBoundedMediaPage() {
      return behavior.media ?? fallback;
    },
  });
}

export function observedReachability(
  overrides: Partial<ReachabilityObservation> = {},
): ReachabilityObservation {
  return {
    observed: true,
    routeBound: true,
    transport: 'LOCAL_WIFI_MANUAL',
    statusClass: '2xx',
    durationMs: 900,
    detail: 'Observed route-bound reachability response.',
    ...overrides,
  };
}

export function observedStatus(
  overrides: Partial<StatusObservation> = {},
): StatusObservation {
  return {
    observed: true,
    routeBound: true,
    transport: 'LOCAL_WIFI_MANUAL',
    statusClass: '2xx',
    durationMs: 800,
    rawFields: {
      model: 'redacted-model',
      firmware: 'redacted-fw',
      power_state: 2,
    },
    ...overrides,
  };
}

export function observedMedia(
  overrides: Partial<MediaPageObservation> = {},
): MediaPageObservation {
  return {
    observed: true,
    routeBound: true,
    transport: 'LOCAL_WIFI_MANUAL',
    statusClass: '2xx',
    durationMs: 1500,
    requestedMax: 5,
    itemCount: 3,
    parseable: true,
    paginationSignalled: false,
    rawItemFields: { id: 'x', size: 123, date: 'y' },
    ...overrides,
  };
}
