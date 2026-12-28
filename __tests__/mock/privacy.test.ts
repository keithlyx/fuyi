/**
 * Privacy and serialization-boundary tests for synthetic mock records.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * These tests fail closed: they prove prohibited fixture data is detected and
 * that safe fixtures serialize deterministically. They do not validate any
 * camera behavior and must not be cited as hardware evidence.
 *
 * @format
 */

import { SYNTHETIC_MODE, type SyntheticScenario } from '../../mock/contracts';
import {
  SyntheticBoundaryError,
  assertSafeSynthetic,
  containsProhibitedData,
  findProhibitedPatterns,
  findProtocolTerms,
  redactSyntheticText,
  serializeSynthetic,
} from '../../mock/privacy';
import { SCENARIOS, listScenarios } from '../../mock/scenarios';

/** Build a minimal synthetic record around an arbitrary free-text detail. */
function recordWithDetail(detail: string): SyntheticScenario {
  return {
    id: 'DISCONNECTED',
    category: 'DISCONNECTED',
    synthetic: SYNTHETIC_MODE,
    title: 'boundary probe',
    phases: ['DISCONNECTED'],
    retry: {
      attemptsUsed: 0,
      maxAttempts: 1,
      bounded: true,
      retryPlanned: false,
    },
    userAction: {
      required: false,
      kind: 'NONE',
      messageKey: 'mock.action.none',
    },
    capability: {
      synthetic: SYNTHETIC_MODE,
      capabilityStatus: 'UNKNOWN',
      evidenceQuality: 'UNKNOWN',
      capabilityKey: detail.length > 0 ? detail : 'synthetic.probe',
    },
  };
}

describe('prohibited-data detection fails closed', () => {
  it('rejects a record carrying an absolute URL', () => {
    expect(() =>
      assertSafeSynthetic(recordWithDetail('https://example.test/status')),
    ).toThrow(SyntheticBoundaryError);
  });

  it('rejects a record carrying a precise private IP address', () => {
    expect(() => assertSafeSynthetic(recordWithDetail('192.168.1.42'))).toThrow(
      SyntheticBoundaryError,
    );
  });

  it('rejects a record carrying a MAC-style address', () => {
    expect(() =>
      assertSafeSynthetic(recordWithDetail('aa:bb:cc:dd:ee:ff')),
    ).toThrow(SyntheticBoundaryError);
  });

  it('rejects a record carrying a UUID-style identifier', () => {
    expect(() =>
      assertSafeSynthetic(
        recordWithDetail('123e4567-e89b-12d3-a456-426614174000'),
      ),
    ).toThrow(SyntheticBoundaryError);
  });

  it('rejects a record carrying an assigned credential', () => {
    expect(() =>
      assertSafeSynthetic(recordWithDetail('password=hunter2secret')),
    ).toThrow(SyntheticBoundaryError);
  });

  it('rejects a record carrying a media filename', () => {
    expect(() =>
      assertSafeSynthetic(recordWithDetail('capture-0001.jpg')),
    ).toThrow(SyntheticBoundaryError);
  });

  it('rejects a record carrying a GPS/EXIF key', () => {
    expect(() => assertSafeSynthetic(recordWithDetail('gpsLatitude'))).toThrow(
      SyntheticBoundaryError,
    );
  });

  it('rejects a record carrying protocol-specific terms', () => {
    expect(() =>
      assertSafeSynthetic(recordWithDetail('ricoh-gatt-characteristic')),
    ).toThrow(SyntheticBoundaryError);
  });

  it('reports the specific rule ids that matched', () => {
    const findings = findProhibitedPatterns('https://example.test/x');
    expect(findings).toContain('url');
  });

  it('detects protocol terms independently of the privacy rules', () => {
    expect(findProtocolTerms('GATT')).not.toHaveLength(0);
    expect(findProtocolTerms('abstract field shape')).toHaveLength(0);
  });

  it('classifies prohibited data without needing serialization', () => {
    expect(containsProhibitedData('no sensitive value here')).toBe(false);
    expect(containsProhibitedData('10.0.0.5')).toBe(true);
  });
});

describe('redaction helpers', () => {
  it('replaces a URL with the redaction marker', () => {
    const redacted = redactSyntheticText('see https://example.test/path');
    expect(redacted).toContain('[redacted]');
    expect(redacted).not.toContain('https://');
  });

  it('bounds over-long text', () => {
    const redacted = redactSyntheticText('a'.repeat(500));
    expect(redacted.length).toBeLessThanOrEqual(160);
  });

  it('returns empty text for a non-string input', () => {
    expect(redactSyntheticText(undefined)).toBe('');
  });
});

describe('safe fixtures pass the boundary', () => {
  it('accepts every registry scenario', () => {
    for (const scenario of listScenarios()) {
      expect(() => assertSafeSynthetic(scenario)).not.toThrow();
    }
  });

  it('rejects any scenario that is mutated to include a URL', () => {
    const unsafe: SyntheticScenario = {
      ...SCENARIOS.DISCONNECTED,
      capability: {
        ...SCENARIOS.DISCONNECTED.capability,
        capabilityKey: 'https://example.test/token',
      },
    };
    expect(() => assertSafeSynthetic(unsafe)).toThrow(SyntheticBoundaryError);
  });

  it('contains no prohibited fixture values anywhere', () => {
    const serialized = JSON.stringify(listScenarios());
    expect(findProhibitedPatterns(serialized)).toEqual([]);
  });

  it('contains no protocol-specific terms anywhere', () => {
    const serialized = JSON.stringify(listScenarios());
    expect(findProtocolTerms(serialized)).toEqual([]);
  });
});

describe('deterministic serialization', () => {
  it('serializes identically across repeated calls', () => {
    for (const scenario of listScenarios()) {
      expect(serializeSynthetic(scenario)).toBe(serializeSynthetic(scenario));
    }
  });

  it('includes the explicit synthetic marker in serialized output', () => {
    const serialized = serializeSynthetic(SCENARIOS.DISCONNECTED);
    expect(serialized).toContain('"synthetic":"SYNTHETIC_ONLY"');
  });

  it('never serializes support or hardware evidence claims', () => {
    for (const scenario of listScenarios()) {
      const serialized = serializeSynthetic(scenario);
      expect(serialized).not.toContain('SUPPORTED');
      expect(serialized).not.toContain('HARDWARE-VERIFIED');
    }
  });
});
