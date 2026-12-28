/**
 * Run-record assembly tests.
 *
 * Prove that a record executes no operations when build identity is missing,
 * that identity is reported explicitly, and that the privacy audit fails
 * closed on prohibited data.
 *
 * @format
 */

import { createRuntimeBuildIdentitySource } from '../../spike/diagnostics/buildIdentity';
import {
  auditStepSanitization,
  collectSanitizationFindings,
  createRecordedOn,
  createRunId,
  assembleRunRecord,
  serializeRunRecord,
} from '../../spike/diagnostics/record';
import { createStaticBuildIdentitySource } from '../../spike/diagnostics/buildIdentity';
import type { DiagnosticStep } from '../../spike/diagnostics/types';
import { createDiagnosticCoordinator } from '../../spike/diagnostics/coordinator';
import { createUnavailableTransport } from '../../spike/diagnostics/transport';

const DATE = new Date(Date.UTC(2026, 8, 19, 12, 0, 0));

/** A syntactically valid 40-character hexadecimal commit SHA. */
const FULL_SHA = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80123';

async function sampleSteps(): Promise<readonly DiagnosticStep[]> {
  const coordinator = createDiagnosticCoordinator({
    platform: 'ANDROID',
    transport: createUnavailableTransport(),
  });
  return coordinator.runAll();
}

describe('run identifiers', () => {
  it('creates a non-identifying run id from a date and sequence', () => {
    expect(createRunId(DATE, 1)).toBe('RUN-20260919-0001');
    expect(createRunId(DATE, 42)).toBe('RUN-20260919-0042');
  });

  it('records only a calendar date, never a precise timestamp', () => {
    expect(createRecordedOn(DATE)).toBe('2026-09-19');
  });
});

describe('assembleRunRecord', () => {
  it('reports MISSING identity and includes zero steps when identity is absent', async () => {
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({}),
      steps: await sampleSteps(),
      date: DATE,
      sequence: 1,
    });

    expect(record.buildIdentity.status).toBe('MISSING');
    expect(record.steps).toHaveLength(0);
    expect(record.schemaVersion).toBe(1);
    expect(record.runId).toBe('RUN-20260919-0001');
  });

  it('lists the missing identity fields without inventing a commit SHA', () => {
    const record = assembleRunRecord({
      platform: 'IOS',
      identitySource: createStaticBuildIdentitySource({
        commitSha: null,
        version: '0.0.1',
        build: '1',
      }),
      steps: [],
      date: DATE,
      sequence: 2,
    });

    expect(record.buildIdentity.status).toBe('MISSING');
    if (record.buildIdentity.status === 'MISSING') {
      expect(record.buildIdentity.missing).toEqual(['commitSha']);
    }
  });

  it('includes sanitized steps when identity is present', async () => {
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: await sampleSteps(),
      date: DATE,
      sequence: 3,
    });

    expect(record.buildIdentity.status).toBe('PRESENT');
    expect(record.steps).toHaveLength(6);
    expect(record.privacy.prohibitedDataIncluded).toBe('NO');
  });

  it('reads runtime identity through the injected global and stays honest when absent', () => {
    const record = assembleRunRecord({
      platform: 'IOS',
      identitySource: createRuntimeBuildIdentitySource(),
      steps: [],
      date: DATE,
      sequence: 4,
    });
    expect(record.buildIdentity.status).toBe('MISSING');
  });
});

describe('privacy audit', () => {
  it('fails closed when a step still contains a prohibited URL', () => {
    const leaky: DiagnosticStep = {
      id: 'LOCAL_REACHABILITY',
      title: 'Local reachability',
      platform: 'ANDROID',
      outcome: 'ERROR',
      reason: 'failed at http://192.168.0.1/v1/ping',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const findings = auditStepSanitization([leaky]);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('LOCAL_REACHABILITY:');
    expect(findings[0]).toContain('url');
  });

  it('passes a fully sanitized step', () => {
    const clean: DiagnosticStep = {
      id: 'LOCAL_REACHABILITY',
      title: 'Local reachability',
      platform: 'ANDROID',
      outcome: 'UNKNOWN',
      reason: 'status_class UNKNOWN route_bound UNKNOWN',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    expect(auditStepSanitization([clean])).toEqual([]);
  });

  it('classifies surviving findings by step and rule without clearing sub-flags', () => {
    const leaky: DiagnosticStep = {
      id: 'BASIC_STATUS',
      title: 'Basic status',
      platform: 'ANDROID',
      outcome: 'ERROR',
      reason: 'password=hunter2serial and ssid: RICOH_GR_123',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const findings = collectSanitizationFindings([leaky]);
    expect(findings).toHaveLength(1);
    expect(findings[0].stepId).toBe('BASIC_STATUS');
    expect(findings[0].ruleIds).toContain('assigned-secret');
    expect(findings[0].ruleIds).toContain('ssid');
  });

  it('fails closed on credential and identifier sub-flags instead of hardcoding NO', async () => {
    const leaky: DiagnosticStep = {
      id: 'LOCAL_REACHABILITY',
      title: 'Local reachability',
      platform: 'ANDROID',
      outcome: 'ERROR',
      reason: 'password=hunter2 and serial=ABC12345',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: [leaky],
      date: DATE,
      sequence: 6,
    });

    expect(record.privacy.prohibitedDataIncluded).toBe('YES');
    expect(record.privacy.credentialsCollected).toBe('YES');
    expect(record.privacy.serialsMacsSsidsShared).toBe('YES');
    expect(record.privacy.prohibitedFindings.length).toBeGreaterThan(0);
  });

  it('fails closed on the photographs sub-flag when a media filename survives', () => {
    const leaky: DiagnosticStep = {
      id: 'BOUNDED_MEDIA_PAGE',
      title: 'Bounded media page',
      platform: 'ANDROID',
      outcome: 'PARTIAL',
      reason: 'item R0001.JPG was returned without redaction',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: [leaky],
      date: DATE,
      sequence: 7,
    });

    expect(record.privacy.prohibitedDataIncluded).toBe('YES');
    expect(record.privacy.photographsShared).toBe('YES');
    expect(record.privacy.prohibitedFindings).toContain(
      'BOUNDED_MEDIA_PAGE:media-filename',
    );
  });

  it('fails closed on the GPS sub-flag when a coordinate value survives', () => {
    const leaky: DiagnosticStep = {
      id: 'BASIC_STATUS',
      title: 'Basic status',
      platform: 'ANDROID',
      outcome: 'PARTIAL',
      reason: 'gps location 11.111111,22.222222 was returned',
      operatorAction: null,
      observation: null,
      downgradedFromSuccess: false,
    };
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: [leaky],
      date: DATE,
      sequence: 8,
    });

    expect(record.privacy.prohibitedDataIncluded).toBe('YES');
    expect(record.privacy.gpsShared).toBe('YES');
    expect(
      record.privacy.prohibitedFindings.some(
        finding =>
          finding.startsWith('BASIC_STATUS:') &&
          finding.includes('coordinate-pair'),
      ),
    ).toBe(true);
  });

  it('reports every privacy sub-flag as NO for a fully sanitized record', async () => {
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: await sampleSteps(),
      date: DATE,
      sequence: 9,
    });

    expect(record.privacy.prohibitedDataIncluded).toBe('NO');
    expect(record.privacy.credentialsCollected).toBe('NO');
    expect(record.privacy.photographsShared).toBe('NO');
    expect(record.privacy.gpsShared).toBe('NO');
    expect(record.privacy.serialsMacsSsidsShared).toBe('NO');
    expect(record.privacy.prohibitedFindings).toEqual([]);
  });
});

describe('serializeRunRecord', () => {
  it('produces deterministic, parseable output with no prohibited data', () => {
    const record = assembleRunRecord({
      platform: 'ANDROID',
      identitySource: createStaticBuildIdentitySource({
        commitSha: FULL_SHA,
        version: '0.0.1',
        build: '1',
      }),
      steps: [],
      date: DATE,
      sequence: 5,
    });
    const text = serializeRunRecord(record);
    expect(JSON.parse(text)).toEqual(record);
    expect(text).not.toContain('http://');
  });
});
