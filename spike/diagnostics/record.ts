/**
 * Sanitized run-record assembly for the diagnostic harness.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * A run record is produced only when build identity is present. If identity is
 * missing the harness returns an explicit missing-identity record and executes
 * no operations, matching the procedure rule that a missing commit/build means
 * `NOT_RUN`. The privacy checklist is computed from the sanitized steps and
 * fails closed if any prohibited pattern is still present.
 *
 * @format
 */

import { resolveBuildIdentity } from './buildIdentity';
import type { BuildIdentitySource } from './buildIdentity';
import {
  findProhibitedPatterns,
  GPS_RULE_IDS,
  MEDIA_RULE_IDS,
} from './redaction';
import type {
  BuildIdentity,
  DiagnosticRunRecord,
  DiagnosticStep,
  OperationId,
  PlatformKind,
  PrivacyChecklist,
} from './types';

export const RUN_RECORD_SCHEMA_VERSION = 1 as const;

/** Generate a non-identifying run reference, e.g. `RUN-20260919-0001`. */
export function createRunId(date: Date, sequence: number): string {
  const yyyy = date.getUTCFullYear().toString().padStart(4, '0');
  const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const dd = date.getUTCDate().toString().padStart(2, '0');
  const ordinal = Math.max(1, Math.trunc(sequence)).toString().padStart(4, '0');
  return `RUN-${yyyy}${mm}${dd}-${ordinal}`;
}

/** Format a calendar date in `YYYY-MM-DD` without a precise timestamp. */
export function createRecordedOn(date: Date): string {
  const yyyy = date.getUTCFullYear().toString().padStart(4, '0');
  const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const dd = date.getUTCDate().toString().padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** A prohibited pattern that survived sanitization for one step. */
export interface SanitizationFinding {
  readonly stepId: OperationId;
  readonly ruleIds: readonly string[];
}

/**
 * Inspect the sanitized steps for any prohibited pattern that survived. This
 * is defence in depth: redaction should already have removed everything, but a
 * record must never be emitted while prohibited data remains.
 */
export function collectSanitizationFindings(
  steps: readonly DiagnosticStep[],
): readonly SanitizationFinding[] {
  const findings: SanitizationFinding[] = [];
  for (const step of steps) {
    const serialized = JSON.stringify(step);
    const ruleIds = findProhibitedPatterns(serialized);
    if (ruleIds.length > 0) {
      findings.push({ stepId: step.id, ruleIds });
    }
  }
  return findings;
}

/**
 * Render findings as `STEP_ID:rule+rule` strings, the shape shown in the
 * privacy checklist and on the root screen.
 */
export function auditStepSanitization(
  steps: readonly DiagnosticStep[],
): readonly string[] {
  return collectSanitizationFindings(steps).map(
    finding => `${finding.stepId}:${finding.ruleIds.join('+')}`,
  );
}

/*
 * Categorize redaction rule ids for the privacy checklist. A rule that cannot
 * be classified does not silently clear a category: `prohibitedDataIncluded`
 * is always `YES` when any finding exists, so an unclassified leak cannot be
 * reported as a clean record.
 */
const CREDENTIAL_RULE_IDS = new Set(['bearer', 'assigned-secret', 'email']);
const IDENTIFIER_RULE_IDS = new Set(['mac', 'uuid', 'serial', 'ssid']);
const PHOTOGRAPH_RULE_IDS = new Set(MEDIA_RULE_IDS);
const GPS_FINDING_RULE_IDS = new Set(GPS_RULE_IDS);

function hasFindingIn(
  findings: readonly SanitizationFinding[],
  ruleIds: ReadonlySet<string>,
): boolean {
  return findings.some(finding =>
    finding.ruleIds.some(ruleId => ruleIds.has(ruleId)),
  );
}

function buildPrivacyChecklist(
  steps: readonly DiagnosticStep[],
): PrivacyChecklist {
  const findings = collectSanitizationFindings(steps);
  return {
    prohibitedDataIncluded: findings.length > 0 ? 'YES' : 'NO',
    // Every sub-flag is derived from the surviving findings so a detected
    // value in any category cannot be reported as `NO`. An unclassified leak
    // still fails the overall `prohibitedDataIncluded` flag closed.
    credentialsCollected: hasFindingIn(findings, CREDENTIAL_RULE_IDS)
      ? 'YES'
      : 'NO',
    photographsShared: hasFindingIn(findings, PHOTOGRAPH_RULE_IDS)
      ? 'YES'
      : 'NO',
    gpsShared: hasFindingIn(findings, GPS_FINDING_RULE_IDS) ? 'YES' : 'NO',
    serialsMacsSsidsShared: hasFindingIn(findings, IDENTIFIER_RULE_IDS)
      ? 'YES'
      : 'NO',
    prohibitedFindings: findings.map(
      finding => `${finding.stepId}:${finding.ruleIds.join('+')}`,
    ),
  };
}

export interface AssembleRunRecordInput {
  readonly platform: PlatformKind;
  readonly identitySource: BuildIdentitySource;
  readonly steps: readonly DiagnosticStep[];
  readonly date: Date;
  readonly sequence: number;
}

/**
 * Assemble a run record. When build identity is missing, no steps are
 * included and the record reports the missing fields explicitly.
 */
export function assembleRunRecord(
  input: AssembleRunRecordInput,
): DiagnosticRunRecord {
  const buildIdentity: BuildIdentity = resolveBuildIdentity(
    input.identitySource.read(),
  );
  const steps = buildIdentity.status === 'PRESENT' ? input.steps : [];
  return {
    schemaVersion: RUN_RECORD_SCHEMA_VERSION,
    runId: createRunId(input.date, input.sequence),
    recordedOn: createRecordedOn(input.date),
    platform: input.platform,
    buildIdentity,
    steps,
    privacy: buildPrivacyChecklist(steps),
  };
}

/**
 * Serialize a record for local review. This is a deterministic, human-readable
 * representation; it is not persisted and is never uploaded.
 */
export function serializeRunRecord(record: DiagnosticRunRecord): string {
  return JSON.stringify(record, null, 2);
}
