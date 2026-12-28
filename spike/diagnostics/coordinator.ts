/**
 * Bounded diagnostic operation coordinator.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * The coordinator is the single place that assigns outcomes. Its central
 * invariant is: an operation may report `SUCCESS` only when it has an observed,
 * route-bound result. Every route-dependent operation re-checks that invariant
 * before returning, so a transport cannot claim success through a default or
 * unbound route. Platform-only operations (BLE discovery/pairing, wake, manual
 * Wi-Fi association) return `ACTION_REQUIRED` because no native port is
 * implemented in this spike.
 *
 * @format
 */

import { associationConstraints, bleConstraints } from './platform';
import {
  clampMediaPageSize,
  getOperation,
  listOperations,
  MAX_MEDIA_PAGE_SIZE,
} from './operations';
import {
  bucketCount,
  bucketTiming,
  redactText,
  sanitizeFieldShape,
} from './redaction';
import type {
  DiagnosticTransport,
  MediaPageObservation,
  ReachabilityObservation,
  StatusObservation,
  TransportFailure,
  TransportOutcome,
} from './transport';
import type {
  DiagnosticStep,
  FieldShape,
  OperationId,
  OperationObservation,
  OperationOutcome,
  PlatformKind,
} from './types';

export interface CoordinatorDeps {
  readonly platform: PlatformKind;
  readonly transport: DiagnosticTransport;
  /** Injectable for deterministic tests; defaults to `Date.now`. */
  readonly now?: () => number;
}

export interface DiagnosticCoordinator {
  runOperation(id: OperationId): Promise<DiagnosticStep>;
  runAll(): Promise<readonly DiagnosticStep[]>;
}

type RouteOutcome = {
  readonly outcome: OperationOutcome;
  readonly reason: string;
  readonly action: string | null;
};

/**
 * Fail-closed invariant guard. Any step claiming `SUCCESS` without an observed,
 * route-bound result is downgraded to `UNKNOWN` and flagged. Exported so tests
 * and reviewers can assert the invariant directly.
 */
export function enforceNoFalseSuccess(step: DiagnosticStep): DiagnosticStep {
  if (step.outcome !== 'SUCCESS') {
    return step;
  }
  const observation = step.observation;
  const proven =
    observation !== null &&
    observation.observed &&
    observation.routeBound === true;
  if (proven) {
    return step;
  }
  return {
    ...step,
    outcome: 'UNKNOWN',
    reason: redactText(`False-success guard: ${step.reason}`),
    downgradedFromSuccess: true,
  };
}

function failureObservation(failure: TransportFailure): OperationObservation {
  return {
    observed: false,
    transport: failure.transport,
    routeBound: failure.routeBound,
    statusClass: failure.timedOut ? 'TIMEOUT' : 'UNKNOWN',
    timingBucket: failure.timedOut ? 'TIMEOUT' : 'UNKNOWN',
    errorClass: failure.errorClass,
    evidenceQuality: 'UNKNOWN',
    detail: redactText(failure.detail),
  };
}

function routeOperationOutcome(
  observation: OperationObservation,
): RouteOutcome {
  if (!observation.observed) {
    const timedOut = observation.statusClass === 'TIMEOUT';
    return {
      outcome: 'ERROR',
      reason: timedOut
        ? 'The bounded local request timed out without an observed response.'
        : `The bounded local request failed (${
            observation.errorClass ?? 'UNKNOWN'
          }).`,
      action:
        'Confirm the camera-local network is active and selected, then retry once. Do not record a raw address or payload.',
    };
  }
  if (observation.routeBound !== true) {
    return {
      outcome: 'ACTION_REQUIRED',
      reason:
        'A response was observed but could not be proven bound to the camera-local route.',
      action:
        'Re-select the camera network and confirm route binding in the native transport before trusting this result. Association is not reachability.',
    };
  }
  if (observation.statusClass === '2xx') {
    return {
      outcome: 'SUCCESS',
      reason:
        'An observed, route-bound local response returned a 2xx status class.',
      action: null,
    };
  }
  return {
    outcome: 'PARTIAL',
    reason: `An observed, route-bound local response returned status class ${observation.statusClass}.`,
    action:
      'Record the status class and timing bucket, then assess whether the camera contract differs from the planning hypothesis.',
  };
}

function makeStep(
  id: OperationId,
  platform: PlatformKind,
  result: RouteOutcome,
  observation: OperationObservation | null,
): DiagnosticStep {
  const descriptor = getOperation(id);
  return enforceNoFalseSuccess({
    id,
    title: descriptor.title,
    platform,
    outcome: result.outcome,
    reason: redactText(result.reason),
    operatorAction: result.action === null ? null : redactText(result.action),
    observation,
    downgradedFromSuccess: false,
  });
}

export function createDiagnosticCoordinator(
  deps: CoordinatorDeps,
): DiagnosticCoordinator {
  const { platform, transport } = deps;
  const now = deps.now ?? (() => Date.now());

  function platformOnlyStep(
    id: 'DISCOVERY_PAIRING' | 'WAKE_HANDOFF' | 'MANUAL_WIFI_FALLBACK',
  ): DiagnosticStep {
    const constraints =
      id === 'MANUAL_WIFI_FALLBACK'
        ? associationConstraints(platform)
        : bleConstraints(platform);
    const first = constraints[0];

    let reason: string;
    let action: string;
    if (id === 'MANUAL_WIFI_FALLBACK') {
      reason =
        'Manual camera Wi-Fi association is an OS action; this harness cannot perform it and does not treat association as reachability.';
      action = `${first.summary} Use the camera's normal documented controls, then run Local reachability to get an actual observation.`;
    } else if (id === 'WAKE_HANDOFF') {
      reason =
        'No native BLE port exists in this spike, so automatic handoff remains UNKNOWN and is never inferred from a manual fallback.';
      action = `${first.summary} If automatic handoff is unavailable, use the manual Wi-Fi fallback.`;
    } else {
      reason =
        'Discovery and pairing need a native BLE port that this spike does not implement, so no scan result is claimed.';
      action = first.summary;
    }

    const observation: OperationObservation = {
      observed: false,
      transport: 'NONE',
      routeBound: null,
      statusClass: 'UNKNOWN',
      timingBucket: 'UNKNOWN',
      errorClass: null,
      evidenceQuality: 'UNKNOWN',
      detail: redactText(reason),
    };

    return enforceNoFalseSuccess({
      id,
      title: getOperation(id).title,
      platform,
      outcome: 'ACTION_REQUIRED',
      reason: redactText(reason),
      operatorAction: redactText(action),
      observation,
      downgradedFromSuccess: false,
    });
  }

  function reachabilityObservation(
    result: TransportOutcome<ReachabilityObservation>,
    measuredMs: number,
  ): OperationObservation {
    if (!result.observed) {
      return failureObservation(result);
    }
    return {
      observed: true,
      transport: result.transport,
      routeBound: result.routeBound,
      statusClass: result.statusClass,
      timingBucket: bucketTiming(measuredMs),
      errorClass: null,
      evidenceQuality: 'UNKNOWN',
      detail: redactText(result.detail),
    };
  }

  function statusObservation(
    result: TransportOutcome<StatusObservation>,
    measuredMs: number,
  ): OperationObservation {
    if (!result.observed) {
      return failureObservation(result);
    }
    const fields: readonly FieldShape[] = sanitizeFieldShape(result.rawFields);
    return {
      observed: true,
      transport: result.transport,
      routeBound: result.routeBound,
      statusClass: result.statusClass,
      timingBucket: bucketTiming(measuredMs),
      errorClass: null,
      evidenceQuality: 'UNKNOWN',
      detail: redactText(
        `Observed ${fields.length} status field(s): ${fields
          .map(field => field.name)
          .join(', ')}`,
      ),
      fields,
    };
  }

  function mediaObservation(
    result: TransportOutcome<MediaPageObservation>,
    boundedMax: number,
    measuredMs: number,
  ): OperationObservation {
    if (!result.observed) {
      return failureObservation(result);
    }
    const fields = sanitizeFieldShape(result.rawItemFields);
    return {
      observed: true,
      transport: result.transport,
      routeBound: result.routeBound,
      statusClass: result.statusClass,
      timingBucket: bucketTiming(measuredMs),
      errorClass: null,
      evidenceQuality: 'UNKNOWN',
      detail: redactText(
        `Observed media page with count bucket ${bucketCount(
          result.itemCount,
        )}; parseable=${result.parseable ? 'YES' : 'NO'}.`,
      ),
      fields,
      countBucket: bucketCount(result.itemCount),
      paginationSignalled: result.paginationSignalled,
      boundExceeded: result.itemCount > boundedMax,
    };
  }

  function noRouteStep(id: OperationId): DiagnosticStep {
    return makeStep(
      id,
      platform,
      {
        outcome: 'ACTION_REQUIRED',
        reason:
          'No sanctioned route-bound camera transport is selected, so no local request can be attempted. Candidate endpoint names are COMMUNITY-DOCUMENTED only and are not a contract.',
        action:
          'Wire a sanctioned native route-bound transport, then re-run this operation. Do not type endpoint paths manually or treat network association as reachability.',
      },
      {
        observed: false,
        transport: 'NONE',
        routeBound: null,
        statusClass: 'UNKNOWN',
        timingBucket: 'UNKNOWN',
        errorClass: null,
        evidenceQuality: 'UNKNOWN',
        detail: redactText(
          'No route-bound transport is available for this operation.',
        ),
      },
    );
  }

  async function runReachability(): Promise<DiagnosticStep> {
    if (!transport.canAttemptLocalRoute) {
      return noRouteStep('LOCAL_REACHABILITY');
    }
    const started = now();
    const result = await transport.probeReachability();
    const observation = reachabilityObservation(result, now() - started);
    return makeStep(
      'LOCAL_REACHABILITY',
      platform,
      routeOperationOutcome(observation),
      observation,
    );
  }

  async function runBasicStatus(): Promise<DiagnosticStep> {
    if (!transport.canAttemptLocalRoute) {
      return noRouteStep('BASIC_STATUS');
    }
    const started = now();
    const result = await transport.readBasicStatus();
    const observation = statusObservation(result, now() - started);
    return makeStep(
      'BASIC_STATUS',
      platform,
      routeOperationOutcome(observation),
      observation,
    );
  }

  async function runMediaPage(): Promise<DiagnosticStep> {
    if (!transport.canAttemptLocalRoute) {
      return noRouteStep('BOUNDED_MEDIA_PAGE');
    }
    const boundedMax = clampMediaPageSize(MAX_MEDIA_PAGE_SIZE);
    const started = now();
    const result = await transport.listBoundedMediaPage(boundedMax);
    const observation = mediaObservation(result, boundedMax, now() - started);

    // An unbound response is never trusted as evidence, even when it also
    // exceeded the bound: route binding takes priority over the over-limit
    // indicator, so the step reports ACTION_REQUIRED rather than PARTIAL.
    if (
      observation.observed &&
      observation.routeBound === true &&
      observation.boundExceeded === true
    ) {
      return makeStep(
        'BOUNDED_MEDIA_PAGE',
        platform,
        {
          outcome: 'PARTIAL',
          reason: `The media response exceeded the requested maximum of ${boundedMax} entries; the build violated its bound.`,
          action:
            'Record the count bucket as a defensive indicator and treat the listing as PARTIAL, not SUCCESS.',
        },
        observation,
      );
    }

    if (observation.observed && result.observed && !result.parseable) {
      return makeStep(
        'BOUNDED_MEDIA_PAGE',
        platform,
        {
          outcome: 'PARTIAL',
          reason:
            'A bounded media response was observed but was not parseable.',
          action:
            'Record the count bucket and parse failure; do not invent field shapes.',
        },
        observation,
      );
    }

    return makeStep(
      'BOUNDED_MEDIA_PAGE',
      platform,
      routeOperationOutcome(observation),
      observation,
    );
  }

  async function runOperation(id: OperationId): Promise<DiagnosticStep> {
    switch (id) {
      case 'DISCOVERY_PAIRING':
      case 'WAKE_HANDOFF':
      case 'MANUAL_WIFI_FALLBACK':
        return platformOnlyStep(id);
      case 'LOCAL_REACHABILITY':
        return runReachability();
      case 'BASIC_STATUS':
        return runBasicStatus();
      case 'BOUNDED_MEDIA_PAGE':
        return runMediaPage();
      default: {
        const exhaustive: never = id;
        throw new Error(
          `Unhandled diagnostic operation: ${String(exhaustive)}`,
        );
      }
    }
  }

  async function runAll(): Promise<readonly DiagnosticStep[]> {
    const steps: DiagnosticStep[] = [];
    for (const descriptor of listOperations()) {
      steps.push(await runOperation(descriptor.id));
    }
    return steps;
  }

  return Object.freeze({ runOperation, runAll });
}
