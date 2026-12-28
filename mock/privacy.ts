/**
 * Privacy boundary for synthetic mock records.
 *
 * SYNTHETIC / NON-PRODUCTION BOUNDARY.
 *
 * Fixtures in this track may retain only abstract states, categories, safe
 * support codes, buckets, and field-name/type shapes. They must never contain
 * photographs/thumbnails/bytes, EXIF/GPS, filenames, serials, MAC/BLE
 * addresses/UUIDs, SSIDs, precise IPs, URLs, raw payloads, credentials, or
 * copied protocol observations.
 *
 * `assertSafeSynthetic` fails closed before a record is stored or serialized.
 * These are high-signal structural filters, not proof that arbitrary future
 * data is safe, so the mock track still keeps a separate scope inspection.
 *
 * @format
 */

import type { SyntheticScenario } from './contracts';

interface ProhibitedRule {
  readonly id: string;
  readonly pattern: RegExp;
}

/*
 * Ordered high-signal rules. URLs are removed before address rules would run
 * so a URL host cannot survive as a bare address. All rules are structural
 * and independent of any real camera or protocol vocabulary.
 */
const PROHIBITED_RULES: readonly ProhibitedRule[] = [
  // Absolute URLs, including scheme, host, port, path, and query string.
  { id: 'url', pattern: /\b[a-z][a-z0-9+.-]{1,15}:\/\/\S+/gi },
  // IPv4 addresses, including precise private ranges.
  { id: 'ipv4', pattern: /\b\d{1,3}(?:\.\d{1,3}){3}\b/g },
  // MAC-style addresses (colon- or dash-separated).
  { id: 'mac', pattern: /\b[0-9a-f]{2}(?:[:-][0-9a-f]{2}){5}\b/gi },
  // Canonical UUID forms, including Bluetooth-style identifiers.
  {
    id: 'uuid',
    pattern:
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
  },
  // Credential assignments and bearer tokens.
  { id: 'bearer', pattern: /\b(?:bearer|basic)\s+[a-z0-9._~+/=-]{8,}/gi },
  {
    id: 'assigned-secret',
    pattern:
      /\b(?:password|passwd|passphrase|secret|token|api[_-]?key|pin|code)\s*[:=]\s*\S+/gi,
  },
  // Email addresses.
  { id: 'email', pattern: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g },
  // Serial-number style assigned values.
  { id: 'serial', pattern: /\b(?:serial|sn|imei|iccid)\s*[:=]\s*\S+/gi },
  // SSID-style assigned values.
  { id: 'ssid', pattern: /\b(?:ssid|network[_-]?name)\s*[:=]\s*\S+/gi },
  // Media filenames/extensions, even without a path.
  {
    id: 'media-filename',
    pattern:
      /\b[\w-]+\.(?:jpe?g|dng|raf|rw2|arw|cr2?|nef|heic?|tiff?|png|bmp|mp4|mov|avi)\b/gi,
  },
  // EXIF/GPS key assignments or bare key tokens.
  {
    id: 'gps',
    pattern:
      /\b(?:exif[_-]?data|exif|gps(?:latitude|longitude|altitude|timestamp)?|geotag)\b/gi,
  },
  // Latitude/longitude assignments and high-precision coordinate pairs.
  {
    id: 'coordinate',
    pattern:
      /\b(?:lat|latitude|lon|lng|long|longitude)\s*[:=]\s*-?\d+(?:\.\d+)?/gi,
  },
  {
    id: 'coordinate-pair',
    pattern: /\b-?\d{1,3}\.\d{3,}\s*[,;]\s*-?\d{1,3}\.\d{3,}\b/g,
  },
  // Embedded image data or long opaque payload strings.
  { id: 'base64', pattern: /(?:data:image\/|base64,)[a-z0-9+/=]{16,}/gi },
];

/**
 * Terms that would indicate a fixture accidentally encodes real Ricoh protocol
 * behavior rather than an abstract synthetic state.
 */
const PROTOCOL_TERMS: readonly RegExp[] = [
  /\bricoh\b/gi,
  /\bgatt\b/gi,
  /\bcharacteristic\b/gi,
  /\buuid\b/gi,
];

/** Redaction marker used if a caller explicitly asks to sanitize text. */
export const REDACTION_MARKER = '[redacted]' as const;

/** Maximum retained length for any synthetic free text. */
export const MAX_SYNTHETIC_TEXT_LENGTH = 160;

/** Rule ids that would indicate photograph/media content. */
export const MEDIA_RULE_IDS: readonly string[] = ['media-filename', 'base64'];

/** Rule ids that would indicate location/GPS content. */
export const GPS_RULE_IDS: readonly string[] = [
  'gps',
  'coordinate',
  'coordinate-pair',
];

/** Find the ids of every prohibited rule matched by raw text. */
export function findProhibitedPatterns(raw: string): readonly string[] {
  const findings: string[] = [];
  for (const rule of PROHIBITED_RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(raw)) {
      findings.push(rule.id);
    }
  }
  return findings;
}

/** True when text matches any prohibited pattern. */
export function containsProhibitedData(raw: string): boolean {
  return findProhibitedPatterns(raw).length > 0;
}

/** Find protocol-specific terms still present in serialized text. */
export function findProtocolTerms(raw: string): readonly string[] {
  const findings: string[] = [];
  for (const pattern of PROTOCOL_TERMS) {
    pattern.lastIndex = 0;
    if (pattern.test(raw)) {
      findings.push(String(pattern));
    }
  }
  return findings;
}

/** Bound and redact arbitrary text before it enters a synthetic record. */
export function redactSyntheticText(raw: string | null | undefined): string {
  if (typeof raw !== 'string') {
    return '';
  }
  let output = raw;
  for (const rule of PROHIBITED_RULES) {
    rule.pattern.lastIndex = 0;
    output = output.replace(rule.pattern, REDACTION_MARKER);
  }
  output = output.replace(/\s+/g, ' ').trim();
  if (output.length > MAX_SYNTHETIC_TEXT_LENGTH) {
    output = `${output.slice(0, MAX_SYNTHETIC_TEXT_LENGTH - 1)}…`;
  }
  return output;
}

/** Thrown when a synthetic record violates the privacy/protocol boundary. */
export class SyntheticBoundaryError extends Error {
  readonly findings: readonly string[];

  constructor(findings: readonly string[]) {
    super(`Synthetic boundary violation: ${findings.join(', ')}`);
    this.name = 'SyntheticBoundaryError';
    this.findings = findings;
  }
}

/**
 * Fail-closed validator. Serializes the candidate record and rejects it if any
 * prohibited data or protocol-specific term is present. Never returns a record
 * that would leak sensitive or protocol evidence.
 */
export function assertSafeSynthetic(record: SyntheticScenario): void {
  const serialized = JSON.stringify(record);
  const findings = [
    ...findProhibitedPatterns(serialized),
    ...findProtocolTerms(serialized).map(term => `protocol-term:${term}`),
  ];
  if (findings.length > 0) {
    throw new SyntheticBoundaryError(findings);
  }
}

/**
 * Serialize a synthetic scenario after passing the privacy boundary. The
 * output is stable for a given input so fixtures replay deterministically.
 */
export function serializeSynthetic(record: SyntheticScenario): string {
  assertSafeSynthetic(record);
  return JSON.stringify(record);
}
