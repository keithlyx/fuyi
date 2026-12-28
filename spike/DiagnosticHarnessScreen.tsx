/**
 * Diagnostic feasibility-harness root screen.
 *
 * SPIKE / NON-PRODUCTION UI. This is disposable diagnostic tooling for the
 * human-operated physical-camera procedure; it is not product navigation and
 * must not become the Alpha UX. It renders the bounded operation catalog, the
 * exact build identity (or its absence), explicit per-operation outcomes, and a
 * sanitized local record preview. It never displays a capability claim stronger
 * than the observed result.
 *
 * @format
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { createDiagnosticHarness } from './diagnostics/harness';
import type { DiagnosticHarness } from './diagnostics/harness';
import { listOperations } from './diagnostics/operations';
import { findProhibitedPatterns } from './diagnostics/redaction';
import { serializeRunRecord } from './diagnostics/record';
import type {
  DiagnosticRunRecord,
  DiagnosticStep,
  OperationId,
  OperationOutcome,
} from './diagnostics/types';

/** Optional injection point for deterministic tests; production uses default. */
export interface DiagnosticHarnessScreenProps {
  readonly harness?: DiagnosticHarness;
}

const OUTCOME_LABEL: Record<OperationOutcome, string> = {
  SUCCESS: 'SUCCESS (observed)',
  PARTIAL: 'PARTIAL',
  UNKNOWN: 'UNKNOWN',
  ACTION_REQUIRED: 'ACTION REQUIRED',
  NOT_RUN: 'NOT RUN',
  ERROR: 'ERROR',
};

function DiagnosticHarnessScreen(
  props: DiagnosticHarnessScreenProps,
): React.JSX.Element {
  const defaultHarness = useMemo(() => createDiagnosticHarness(), []);
  const harness = props.harness ?? defaultHarness;

  const [steps, setSteps] = useState<readonly DiagnosticStep[]>([]);
  const [record, setRecord] = useState<DiagnosticRunRecord | null>(null);
  const [running, setRunning] = useState(false);

  /** Swallow rejections from fire-and-forget press handlers. */
  const ignore = useCallback((promise: Promise<unknown>): void => {
    promise.catch(() => undefined);
  }, []);

  const runOne = useCallback(
    async (id: OperationId) => {
      setRunning(true);
      try {
        const step = await harness.runOne(id);
        setSteps(previous => [
          ...previous.filter(existing => existing.id !== id),
          step,
        ]);
        setRecord(null);
      } finally {
        setRunning(false);
      }
    },
    [harness],
  );

  const runAll = useCallback(async () => {
    setRunning(true);
    try {
      const next = await harness.runAll();
      setSteps(next);
      setRecord(harness.buildRecord(next));
    } finally {
      setRunning(false);
    }
  }, [harness]);

  const blockedReason = harness.blockedReason();
  const recordPreview = record === null ? null : serializeRunRecord(record);
  const recordFindings =
    recordPreview === null ? [] : findProhibitedPatterns(recordPreview);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>RICOH-SPIKE-001 diagnostic harness</Text>
        <Text style={styles.warning}>
          Disposable spike tooling. No production CameraAdapter, persistence, or
          sync. No hardware result is claimed here.
        </Text>

        <Section title="Build identity">
          {blockedReason === null ? (
            <Text style={styles.identityOk}>
              PRESENT — immutable identity supplied
            </Text>
          ) : (
            <>
              <Text style={styles.identityMissing}>MISSING</Text>
              <Text style={styles.body}>{blockedReason}</Text>
            </>
          )}
        </Section>

        <Section title="Platform">
          <Text style={styles.body}>Runtime platform: {harness.platform}</Text>
          <Text style={styles.body}>
            Android and iOS operations use narrow platform APIs or return
            ACTION_REQUIRED / UNKNOWN with a reason. Association is never
            treated as reachability.
          </Text>
        </Section>

        <Section title="Bounded operations">
          {listOperations().map(operation => (
            <View key={operation.id} style={styles.operationRow}>
              <Text style={styles.operationTitle}>{operation.title}</Text>
              <Text style={styles.body}>{operation.purpose}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Run ${operation.title}`}
                disabled={running}
                style={styles.button}
                onPress={() => {
                  ignore(runOne(operation.id));
                }}
              >
                <Text style={styles.buttonText}>Run once</Text>
              </Pressable>
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Run all bounded operations"
            disabled={running}
            style={styles.primaryButton}
            onPress={() => {
              ignore(runAll());
            }}
          >
            <Text style={styles.buttonText}>Run all bounded operations</Text>
          </Pressable>
        </Section>

        <Section title="Step-level results">
          {steps.length === 0 ? (
            <Text style={styles.body}>
              NOT RUN — no operation has executed.
            </Text>
          ) : (
            steps.map(step => <StepRow key={step.id} step={step} />)
          )}
        </Section>

        {record !== null ? (
          <Section title="Sanitized run record preview">
            <Text style={styles.body}>
              Prohibited-data check:{' '}
              {recordFindings.length === 0 ? 'PASS' : 'FAIL'}
            </Text>
            <Text style={styles.mono}>{recordPreview}</Text>
          </Section>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Section(props: {
  readonly title: string;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{props.title}</Text>
      {props.children}
    </View>
  );
}

function StepRow(props: { readonly step: DiagnosticStep }): React.JSX.Element {
  const { step } = props;
  return (
    <View style={styles.stepRow}>
      <Text style={styles.stepTitle}>{step.title}</Text>
      <Text style={styles.outcome}>{OUTCOME_LABEL[step.outcome]}</Text>
      <Text style={styles.body}>{step.reason}</Text>
      {step.operatorAction === null ? null : (
        <Text style={styles.action}>Action: {step.operatorAction}</Text>
      )}
      {step.observation === null ? null : (
        <Text style={styles.body}>
          transport={step.observation.transport} route_bound=
          {step.observation.routeBound === null
            ? 'UNKNOWN'
            : step.observation.routeBound
            ? 'PASS'
            : 'FAIL'}{' '}
          status_class={step.observation.statusClass} timing=
          {step.observation.timingBucket}
        </Text>
      )}
      {step.downgradedFromSuccess ? (
        <Text style={styles.identityMissing}>
          Downgraded by the false-success guard.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f7f7',
  },
  content: {
    padding: 16,
    paddingBottom: 48,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  warning: {
    marginTop: 8,
    marginBottom: 16,
    fontSize: 13,
    color: '#7a2e00',
  },
  section: {
    marginBottom: 20,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 4,
  },
  identityOk: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1b5e20',
  },
  identityMissing: {
    fontSize: 14,
    fontWeight: '600',
    color: '#b00020',
  },
  operationRow: {
    marginBottom: 14,
  },
  operationTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#3b3b3b',
  },
  primaryButton: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: '#0b57d0',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  stepRow: {
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#cccccc',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  outcome: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  action: {
    fontSize: 13,
    color: '#0b57d0',
    marginBottom: 4,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 11,
  },
});

export default DiagnosticHarnessScreen;
