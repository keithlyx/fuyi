/**
 * Coordinator operation/state model tests.
 *
 * These tests prove the no-false-success invariant, bounded media behaviour,
 * explicit platform unknown/action-required states, and route-binding
 * separation. No hardware or network is used.
 *
 * @format
 */

import {
  createDiagnosticCoordinator,
  enforceNoFalseSuccess,
} from '../../spike/diagnostics/coordinator';
import {
  getOperation,
  listOperations,
  MAX_MEDIA_PAGE_SIZE,
} from '../../spike/diagnostics/operations';
import { createUnavailableTransport } from '../../spike/diagnostics/transport';
import type { DiagnosticStep } from '../../spike/diagnostics/types';
import {
  createFakeTransport,
  observedMedia,
  observedReachability,
  observedStatus,
} from './fakes';
import { transportFailure } from '../../spike/diagnostics/transport';

function makeCoordinator(
  behavior: Parameters<typeof createFakeTransport>[0],
  platform: 'ANDROID' | 'IOS' | 'UNKNOWN' = 'ANDROID',
) {
  return createDiagnosticCoordinator({
    platform,
    transport: createFakeTransport(behavior),
  });
}

describe('operation catalog', () => {
  it('exposes exactly the bounded operations from the procedure', () => {
    expect(listOperations().map(op => op.id)).toEqual([
      'DISCOVERY_PAIRING',
      'WAKE_HANDOFF',
      'MANUAL_WIFI_FALLBACK',
      'LOCAL_REACHABILITY',
      'BASIC_STATUS',
      'BOUNDED_MEDIA_PAGE',
    ]);
  });

  it('bounds the media page to at most five entries', () => {
    expect(MAX_MEDIA_PAGE_SIZE).toBe(5);
  });

  it('describes every operation and marks only route-dependent ones as needing a local route', () => {
    const catalog = listOperations();
    expect(catalog).toHaveLength(6);
    for (const descriptor of catalog) {
      expect(descriptor.title).not.toHaveLength(0);
      expect(descriptor.purpose).not.toHaveLength(0);
      expect(getOperation(descriptor.id)).toBe(descriptor);
    }
    expect(
      catalog.filter(op => op.requiresLocalRoute).map(op => op.id),
    ).toEqual(['LOCAL_REACHABILITY', 'BASIC_STATUS', 'BOUNDED_MEDIA_PAGE']);
  });

  it('returns a frozen catalog that cannot be mutated by a caller', () => {
    const catalog = listOperations();
    expect(Object.isFrozen(catalog)).toBe(true);
    expect(Object.isFrozen(catalog[0])).toBe(true);
  });
});

describe('operation catalog exhaustiveness', () => {
  it('rejects an unknown operation id rather than inventing a descriptor', () => {
    expect(() => getOperation('NOT_AN_OPERATION' as never)).toThrow(
      /Unknown diagnostic operation/,
    );
  });
});

describe('no false success', () => {
  it('reports SUCCESS for an observed, route-bound 2xx reachability result', async () => {
    const coordinator = makeCoordinator({
      reachability: observedReachability(),
    });
    const step = await coordinator.runOperation('LOCAL_REACHABILITY');
    expect(step.outcome).toBe('SUCCESS');
    expect(step.observation?.routeBound).toBe(true);
    expect(step.downgradedFromSuccess).toBe(false);
  });

  it('returns ACTION_REQUIRED, never SUCCESS, when an observed response is not route-bound', async () => {
    const coordinator = makeCoordinator({
      reachability: observedReachability({ routeBound: false }),
    });
    const step = await coordinator.runOperation('LOCAL_REACHABILITY');
    expect(step.outcome).toBe('ACTION_REQUIRED');
    expect(step.outcome).not.toBe('SUCCESS');
    expect(step.operatorAction).not.toBeNull();
  });

  it('downgrades a step that claims SUCCESS without an observed result', () => {
    const dishonest: DiagnosticStep = {
      id: 'LOCAL_REACHABILITY',
      title: 'Local reachability',
      platform: 'ANDROID',
      outcome: 'SUCCESS',
      reason: 'Transport claimed success.',
      operatorAction: null,
      observation: {
        observed: false,
        transport: 'NONE',
        routeBound: null,
        statusClass: 'UNKNOWN',
        timingBucket: 'UNKNOWN',
        errorClass: null,
        evidenceQuality: 'UNKNOWN',
        detail: 'nothing observed',
      },
      downgradedFromSuccess: false,
    };
    const guarded = enforceNoFalseSuccess(dishonest);
    expect(guarded.outcome).toBe('UNKNOWN');
    expect(guarded.downgradedFromSuccess).toBe(true);
    expect(guarded.reason).toContain('False-success guard');
  });

  it.each([null, false])(
    'downgrades a SUCCESS claim whose route binding is %s',
    routeBound => {
      const dishonest: DiagnosticStep = {
        id: 'BASIC_STATUS',
        title: 'Basic status',
        platform: 'ANDROID',
        outcome: 'SUCCESS',
        reason: 'Transport claimed success but route binding is unproven.',
        operatorAction: null,
        observation: {
          observed: true,
          transport: 'LOCAL_WIFI_AUTO',
          routeBound,
          statusClass: '2xx',
          timingBucket: '<5s',
          errorClass: null,
          evidenceQuality: 'UNKNOWN',
          detail: 'response observed',
        },
        downgradedFromSuccess: false,
      };
      const guarded = enforceNoFalseSuccess(dishonest);
      expect(guarded.outcome).toBe('UNKNOWN');
      expect(guarded.downgradedFromSuccess).toBe(true);
    },
  );

  it('downgrades a SUCCESS claim that has no observation at all', () => {
    const dishonest: DiagnosticStep = {
      id: 'BOUNDED_MEDIA_PAGE',
      title: 'Bounded media page',
      platform: 'IOS',
      outcome: 'SUCCESS',
      reason: 'Transport claimed success with no observation.',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const guarded = enforceNoFalseSuccess(dishonest);
    expect(guarded.outcome).toBe('UNKNOWN');
    expect(guarded.observation).toBeNull();
  });

  it('leaves an honest non-SUCCESS step untouched', () => {
    const honest: DiagnosticStep = {
      id: 'WAKE_HANDOFF',
      title: 'Wake / automatic handoff',
      platform: 'ANDROID',
      outcome: 'NOT_RUN',
      reason: 'not run',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    expect(enforceNoFalseSuccess(honest)).toBe(honest);
  });

  it('maps a timeout to ERROR with TIMEOUT status class, never SUCCESS', async () => {
    const coordinator = makeCoordinator({
      reachability: transportFailure({
        routeBound: null,
        transport: 'LOCAL_WIFI_MANUAL',
        errorClass: 'TIMEOUT',
        timedOut: true,
        detail: 'Request timed out after the bounded wait.',
      }),
    });
    const step = await coordinator.runOperation('LOCAL_REACHABILITY');
    expect(step.outcome).toBe('ERROR');
    expect(step.observation?.statusClass).toBe('TIMEOUT');
  });

  it('never emits SUCCESS for any step run on the unavailable runtime transport', async () => {
    const coordinator = createDiagnosticCoordinator({
      platform: 'ANDROID',
      transport: createUnavailableTransport(),
    });
    const steps = await coordinator.runAll();
    expect(steps.every(step => step.outcome !== 'SUCCESS')).toBe(true);
  });
});

describe('platform-only operations', () => {
  it.each(['ANDROID', 'IOS', 'UNKNOWN'] as const)(
    'returns ACTION_REQUIRED with a reason for discovery, wake, and manual fallback on %s',
    async platform => {
      const coordinator = createDiagnosticCoordinator({
        platform,
        transport: createUnavailableTransport(),
      });
      for (const id of [
        'DISCOVERY_PAIRING',
        'WAKE_HANDOFF',
        'MANUAL_WIFI_FALLBACK',
      ] as const) {
        const step = await coordinator.runOperation(id);
        expect(step.outcome).toBe('ACTION_REQUIRED');
        expect(step.reason).not.toHaveLength(0);
        expect(step.operatorAction).not.toBeNull();
        expect(step.platform).toBe(platform);
      }
    },
  );

  it('keeps automatic handoff UNKNOWN/PARTIAL and separate from manual fallback', async () => {
    const coordinator = createDiagnosticCoordinator({
      platform: 'ANDROID',
      transport: createUnavailableTransport(),
    });
    const wake = await coordinator.runOperation('WAKE_HANDOFF');
    const manual = await coordinator.runOperation('MANUAL_WIFI_FALLBACK');
    expect(wake.reason).toContain('UNKNOWN');
    expect(manual.reason).toContain('association');
    expect(manual.reason).not.toContain('automatic handoff is supported');
  });
});

describe('basic status', () => {
  it('records field names and types but no raw values', async () => {
    const coordinator = makeCoordinator({ status: observedStatus() });
    const step = await coordinator.runOperation('BASIC_STATUS');
    expect(step.outcome).toBe('SUCCESS');
    expect(step.observation?.fields).toEqual([
      { name: 'model', type: 'string' },
      { name: 'firmware', type: 'string' },
      { name: 'power_state', type: 'number' },
    ]);
    const serialized = JSON.stringify(step);
    expect(serialized).not.toContain('redacted-model');
    expect(serialized).not.toContain('redacted-fw');
  });
});

describe('bounded media page', () => {
  it('accepts a parseable page within the bound', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ itemCount: 5 }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('SUCCESS');
    expect(step.observation?.countBucket).toBe('1-5');
    expect(step.observation?.boundExceeded).toBe(false);
  });

  it('reports PARTIAL when the response exceeds the requested maximum', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ itemCount: 9 }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('PARTIAL');
    expect(step.observation?.boundExceeded).toBe(true);
    expect(step.observation?.countBucket).toBe('6-20');
    expect(step.observation?.countBucket).not.toBe('1-5');
  });

  it('reports PARTIAL and invents no field shapes when the page is unparseable', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ parseable: false, rawItemFields: null }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('PARTIAL');
    expect(step.observation?.fields).toEqual([]);
  });

  it('reports a zero-item page honestly rather than as a failure', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ itemCount: 0, rawItemFields: null }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('SUCCESS');
    expect(step.observation?.countBucket).toBe('0');
  });

  it('does not report SUCCESS when the media request is unbound', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ routeBound: false }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('ACTION_REQUIRED');
  });

  it('prioritizes ACTION_REQUIRED over PARTIAL for an unbound over-limit page', async () => {
    const coordinator = makeCoordinator({
      media: observedMedia({ routeBound: false, itemCount: 9 }),
    });
    const step = await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(step.outcome).toBe('ACTION_REQUIRED');
    expect(step.observation?.boundExceeded).toBe(true);
    expect(step.operatorAction).not.toBeNull();
  });

  it('passes the clamped five-item bound to the transport rather than an unbounded request', async () => {
    const requested: number[] = [];
    const coordinator = createDiagnosticCoordinator({
      platform: 'ANDROID',
      transport: {
        ...createFakeTransport({ media: observedMedia() }),
        async listBoundedMediaPage(requestedMax: number) {
          requested.push(requestedMax);
          return observedMedia({ requestedMax });
        },
      },
    });
    await coordinator.runOperation('BOUNDED_MEDIA_PAGE');
    expect(requested).toEqual([MAX_MEDIA_PAGE_SIZE]);
  });
});

describe('unknown and action-required behavior', () => {
  it('never claims SUCCESS on an UNKNOWN platform for any operation', async () => {
    const coordinator = createDiagnosticCoordinator({
      platform: 'UNKNOWN',
      transport: createUnavailableTransport(),
    });
    const steps = await coordinator.runAll();
    expect(steps.every(step => step.platform === 'UNKNOWN')).toBe(true);
    expect(steps.every(step => step.outcome !== 'SUCCESS')).toBe(true);
  });

  it('returns ACTION_REQUIRED for route operations when no sanctioned transport exists', async () => {
    const coordinator = createDiagnosticCoordinator({
      platform: 'ANDROID',
      transport: createUnavailableTransport(),
    });
    for (const id of [
      'LOCAL_REACHABILITY',
      'BASIC_STATUS',
      'BOUNDED_MEDIA_PAGE',
    ] as const) {
      const step = await coordinator.runOperation(id);
      expect(step.outcome).toBe('ACTION_REQUIRED');
      expect(step.operatorAction).not.toBeNull();
      expect(step.observation?.transport).toBe('NONE');
      expect(step.observation?.routeBound).toBeNull();
    }
  });
});

describe('runAll', () => {
  it('runs every catalog operation and returns one step each', async () => {
    const coordinator = makeCoordinator({
      reachability: observedReachability(),
      status: observedStatus(),
      media: observedMedia(),
    });
    const steps = await coordinator.runAll();
    expect(steps.map(step => step.id)).toEqual(
      listOperations().map(op => op.id),
    );
  });

  it('uses the injected clock for deterministic timing buckets', async () => {
    let ticks = 0;
    const coordinator = createDiagnosticCoordinator({
      platform: 'ANDROID',
      transport: createFakeTransport({ reachability: observedReachability() }),
      now: () => {
        ticks += 1;
        return ticks === 1 ? 0 : 1200;
      },
    });
    const step = await coordinator.runOperation('LOCAL_REACHABILITY');
    expect(step.observation?.timingBucket).toBe('<5s');
  });
});
