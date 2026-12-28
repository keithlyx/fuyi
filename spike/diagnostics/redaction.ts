/**
 * Sanitization and redaction helpers for the diagnostic harness.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * The physical procedure forbids retaining or displaying credentials,
 * photographs/thumbnails/EXIF/GPS, serials, MAC/BLE addresses/UUIDs, SSIDs,
 * precise private IP addresses, raw URLs/query strings, headers, bodies, or
 * full BLE payloads. Everything that leaves the transport seam passes through
 * these helpers, and `findProhibitedPatterns`/`containsProhibitedData` fail
 * closed if a prohibited pattern is still present.
 *
 * These are high-signal structural filters, not a proof that arbitrary future
 * transport data is safe. They cover the prohibited classes the procedure
 * names explicitly (credentials, identifiers, addresses, URLs, paths, camera
 * media filenames/extensions, EXIF/GPS keys, and decimal coordinate pairs);
 * a future transport must still be reviewed before it is trusted.
 *
 * @format
 */

import type {
  CountBucket,
  ErrorClass,
  FieldShape,
  StatusClass,
  TimingBucket,
} from './types';

/** Marker substituted for any redacted span. */
export const REDACTION_MARKER = '[redacted]' as const;

/** Maximum retained length for any free-text detail. */
export const MAX_DETAIL_LENGTH = 120;

interface RedactionRule {
  readonly id: string;
  readonly pattern: RegExp;
}

/*
 * Ordered high-signal rules. Order matters: URLs are removed before the
 * address rules so a URL host cannot survive as a bare address.
 */
const REDACTION_RULES: readonly RedactionRule[] = [
  // Any absolute URL, including scheme, host, port, path, and query string.
  { id: 'url', pattern: /\b[a-z][a-z0-9+.-]{1,15}:\/\/\S+/gi },
  // Query-string fragments that reached this function on their own.
  { id: 'query', pattern: /\?[^\s]*=[^\s]*/g },
  // IPv4 addresses, including precise private ranges.
  { id: 'ipv4', pattern: /\b\d{1,3}(?:\.\d{1,3}){3}\b/g },
  // MAC addresses (colon- or dash-separated).
  { id: 'mac', pattern: /\b[0-9a-f]{2}(?:[:-][0-9a-f]{2}){5}\b/gi },
  // Bluetooth 128-bit UUIDs and other canonical UUID forms.
  {
    id: 'uuid',
    pattern:
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
  },
  // Bare domain-like hostnames with a common local TLD.
  { id: 'host', pattern: /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.local\b/gi },
  // Bearer tokens and common credential assignments.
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
  // Windows-style filesystem paths (filenames/folders are prohibited).
  { id: 'path', pattern: /[a-z]:\\(?:[^\s\\]+\\)*[^\s\\]*/gi },
  // POSIX-style absolute paths.
  { id: 'posix-path', pattern: /(?:\/[\w.-]+){2,}\/?/g },
  // Camera media filenames/extensions, even when they arrive without a path.
  {
    id: 'media-filename',
    pattern:
      /\b[\w-]+\.(?:jpe?g|dng|raf|rw2|arw|cr2?|nef|heic?|tiff?|png|bmp|mp4|mov|avi)\b/gi,
  },
  // EXIF/GPS key assignments, including quoted JSON keys and values.
  {
    id: 'gps-key',
    pattern:
      /["']?\b(?:exif|gps|gpslatitude|gpslongitude|gpsaltitude|gpstimestamp|geotag|location)\b["']?\s*[:=]\s*\S+/gi,
  },
  // Bare EXIF/GPS key tokens, even without a value (e.g. a field name).
  {
    id: 'gps-key-token',
    pattern:
      /\b(?:exif[_-]?data|exif|gps(?:latitude|longitude|altitude|timestamp)?|geotag)\b/gi,
  },
  // Latitude/longitude assignments without a value pattern.
  {
    id: 'coordinate-assignment',
    pattern:
      /\b(?:lat|latitude|lon|lng|long|longitude)\s*[:=]\s*-?\d+(?:\.\d+)?/gi,
  },
  // Decimal coordinate pairs (latitude, longitude) with high precision.
  {
    id: 'coordinate-pair',
    pattern: /\b-?\d{1,3}\.\d{3,}\s*[,;]\s*-?\d{1,3}\.\d{3,}\b/g,
  },
];

/** Redaction rule ids that indicate photograph/media content. */
export const MEDIA_RULE_IDS: readonly string[] = ['media-filename'];

/** Redaction rule ids that indicate location/GPS content. */
export const GPS_RULE_IDS: readonly string[] = [
  'gps-key',
  'gps-key-token',
  'coordinate-assignment',
  'coordinate-pair',
];

/**
 * Reduce arbitrary text to a bounded, redacted detail string. Any rule match
 * is replaced with the redaction marker; the result is collapsed and capped.
 */
export function redactText(raw: string | null | undefined): string {
  if (typeof raw !== 'string') {
    return '';
  }
  let output = raw;
  for (const rule of REDACTION_RULES) {
    rule.pattern.lastIndex = 0;
    output = output.replace(rule.pattern, REDACTION_MARKER);
  }
  output = output.replace(/\s+/g, ' ').trim();
  if (output.length > MAX_DETAIL_LENGTH) {
    output = `${output.slice(0, MAX_DETAIL_LENGTH - 1)}…`;
  }
  return output;
}

/** True when text still matches a prohibited pattern after redaction. */
export function containsProhibitedData(raw: string): boolean {
  for (const rule of REDACTION_RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(raw)) {
      return true;
    }
  }
  return false;
}

/**
 * Fail-closed guard used before an observation may be retained. Returns the
 * offending rule ids when prohibited data is present.
 */
export function findProhibitedPatterns(raw: string): readonly string[] {
  const findings: string[] = [];
  for (const rule of REDACTION_RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(raw)) {
      findings.push(rule.id);
    }
  }
  return findings;
}

/**
 * Normalize a numeric HTTP status to a status class. Unknown or absent codes
 * map to `UNKNOWN`; a timeout is represented by a null status plus the
 * `TIMEOUT` timing bucket at the transport seam.
 */
export function classifyStatusClass(
  status: number | null | undefined,
): StatusClass {
  if (typeof status !== 'number' || !Number.isFinite(status)) {
    return 'UNKNOWN';
  }
  if (status >= 200 && status < 300) {
    return '2xx';
  }
  if (status >= 400 && status < 500) {
    return '4xx';
  }
  if (status >= 500 && status < 600) {
    return '5xx';
  }
  return 'UNKNOWN';
}

/** Map a measured duration to a coarse bucket. */
export function bucketTiming(ms: number | null | undefined): TimingBucket {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return 'UNKNOWN';
  }
  if (ms < 5000) {
    return '<5s';
  }
  if (ms <= 15000) {
    return '5-15s';
  }
  return '>15s';
}

/** Map an observed item count to a coarse, privacy-safe bucket. */
export function bucketCount(count: number | null | undefined): CountBucket {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) {
    return 'UNKNOWN';
  }
  if (count === 0) {
    return '0';
  }
  if (count <= 5) {
    return '1-5';
  }
  if (count <= 20) {
    return '6-20';
  }
  return '>20';
}

/** Collapse a raw field list to sanitized names and JSON-like types only. */
export function sanitizeFieldShape(
  raw: Record<string, unknown> | null | undefined,
): readonly FieldShape[] {
  if (raw == null || typeof raw !== 'object') {
    return [];
  }
  return Object.keys(raw)
    .slice(0, 32)
    .map(name => Object.freeze({ name, type: describeType(raw[name]) }));
}

function describeType(value: unknown): string {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  return typeof value;
}

const ERROR_CLASS_BY_CODE: readonly (readonly [
  ErrorClass,
  readonly string[],
])[] = [
  ['TIMEOUT', ['ETIMEDOUT', 'TIMEOUT', 'ESOCKETTIMEDOUT']],
  ['CONNECTION_REFUSED', ['ECONNREFUSED', 'CONNECTION_REFUSED']],
  ['NETWORK_UNREACHABLE', ['ENETUNREACH', 'EHOSTUNREACH', 'ENETDOWN']],
  ['TLS_ERROR', ['ERR_TLS', 'CERTIFICATE']],
  ['PARSE_ERROR', ['PARSE', 'SYNTAX']],
  ['PERMISSION_DENIED', ['EACCES', 'EPERM', 'PERMISSION']],
  ['CANCELLED', ['ABORT', 'CANCEL']],
];

/**
 * Reduce an arbitrary error/string to a normalized, non-identifying class.
 * The raw message is never returned.
 */
export function classifyError(error: unknown): ErrorClass | null {
  if (error == null) {
    return null;
  }
  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
      ? error.message
      : '';
  const code =
    typeof error === 'object' &&
    error !== null &&
    typeof (error as { code?: unknown }).code === 'string'
      ? ((error as { code: string }).code as string)
      : '';
  const haystack = `${code} ${message}`.toUpperCase();
  for (const [errorClass, needles] of ERROR_CLASS_BY_CODE) {
    if (needles.some(needle => haystack.includes(needle))) {
      return errorClass;
    }
  }
  return 'UNKNOWN';
}
