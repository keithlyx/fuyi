/**
 * Diagnostic harness facade.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * The facade wires the immutable build identity, the bounded operation
 * coordinator, and the sanitized run record into a single disposable API used
 * by the diagnostic root screen. It holds no durable state and performs no
 * persistence. If identity is missing the harness refuses to execute and
 * returns a NOT_RUN record.
 *
 * @format
 */

import {
  createRuntimeBuildIdentitySource,
  resolveBuildIdentity,
  type BuildIdentitySource,
} from './buildIdentity';
import {
  createDiagnosticCoordinator,
  type DiagnosticCoordinator,
  type CoordinatorDeps,
} from './coordinator';
import { listOperations } from './operations';
import { assembleRunRecord, createRecordedOn } from './record';
import {
  createUnavailableTransport,
  type DiagnosticTransport,
} from './transport';
import { detectPlatform } from './platform';
import {
  OPERATION_IDS,
  type DiagnosticRunRecord,
  type DiagnosticStep,
} from './types';

/** Options for creating a harness. Tests inject deterministic dependencies. */
export interface HarnessOptions {
  readonly identitySource?: BuildIdentitySource;
  readonly transport?: DiagnosticTransport;
  readonly platform?: CoordinatorDeps['platform'];
  readonly now?: () => number;
  readonly date?: () => Date;
  readonly sequence?: () => number;
}

/** The public, disposable diagnostic-harness surface. */
export interface DiagnosticHarness {
  readonly platform: CoordinatorDeps['platform'];
  /** True when an immutable build identity is available for a run. */
  canRun(): boolean;
  /** Reason a run is blocked; null when a run is possible. */
  blockedReason(): string | null;
  runOne(id: (typeof OPERATION_IDS)[number]): Promise<DiagnosticStep>;
  runAll(): Promise<readonly DiagnosticStep[]>;
  /** Assemble a sanitized record from the supplied steps. */
  buildRecord(steps: readonly DiagnosticStep[]): DiagnosticRunRecord;
}

export function createDiagnosticHarness(
  options: HarnessOptions = {},
): DiagnosticHarness {
  const identitySource =
    options.identitySource ?? createRuntimeBuildIdentitySource();
  const platform = options.platform ?? detectPlatform();
  const transport = options.transport ?? createUnavailableTransport();
  const date = options.date ?? (() => new Date());
  let defaultSequence = 1;
  const sequence = options.sequence ?? (() => defaultSequence++);

  const coordinator: DiagnosticCoordinator = createDiagnosticCoordinator({
    platform,
    transport,
    now: options.now,
  });

  function identity() {
    return resolveBuildIdentity(identitySource.read());
  }

  function canRun(): boolean {
    return identity().status === 'PRESENT';
  }

  function blockedReason(): string | null {
    const resolved = identity();
    if (resolved.status === 'PRESENT') {
      return null;
    }
    return `Missing build identity: ${resolved.missing.join(
      ', ',
    )}. The procedure requires NOT_RUN until the exact commit SHA, version, and build are supplied.`;
  }

  function notRunStep(id: (typeof OPERATION_IDS)[number]): DiagnosticStep {
    const descriptor = listOperations().find(operation => operation.id === id);
    const reason =
      blockedReason() ?? 'Build identity is unavailable; the run is NOT_RUN.';
    return {
      id,
      title: descriptor?.title ?? id,
      platform,
      outcome: 'NOT_RUN',
      reason,
      operatorAction:
        'Supply the exact commit SHA, application version, and build number, then re-run. Do not fill the gap from memory.',
      observation: null,
      downgradedFromSuccess: false,
    };
  }

  async function runOne(
    id: (typeof OPERATION_IDS)[number],
  ): Promise<DiagnosticStep> {
    if (!canRun()) {
      return notRunStep(id);
    }
    return coordinator.runOperation(id);
  }

  async function runAll(): Promise<readonly DiagnosticStep[]> {
    if (!canRun()) {
      return OPERATION_IDS.map(notRunStep);
    }
    return coordinator.runAll();
  }

  function buildRecord(steps: readonly DiagnosticStep[]): DiagnosticRunRecord {
    return assembleRunRecord({
      platform,
      identitySource,
      steps,
      date: date(),
      sequence: sequence(),
    });
  }

  return Object.freeze({
    platform,
    canRun,
    blockedReason,
    runOne,
    runAll,
    buildRecord,
  });
}

/** Convenience export used by the root screen for the recorded date. */
export { createRecordedOn };
