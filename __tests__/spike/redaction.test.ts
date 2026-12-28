/**
 * Redaction and sanitization tests.
 *
 * These are the privacy-critical tests for the spike. The physical procedure
 * forbids credentials, identifiers, addresses, URLs, query strings, paths, and
 * payload content in shared evidence. The helpers must remove them, and the
 * fail-closed guard must detect any that remain.
 *
 * @format
 */

import {
  bucketCount,
  bucketTiming,
  classifyError,
  classifyStatusClass,
  containsProhibitedData,
  findProhibitedPatterns,
  GPS_RULE_IDS,
  MEDIA_RULE_IDS,
  redactText,
  REDACTION_MARKER,
  sanitizeFieldShape,
} from '../../spike/diagnostics/redaction';

describe('redactText', () => {
  it('removes an absolute URL including its query string', () => {
    const output = redactText(
      'GET http://192.168.0.1/v1/photos?limit=5&token=abc',
    );
    expect(output).not.toContain('192.168.0.1');
    expect(output).not.toContain('/v1/photos');
    expect(output).not.toContain('token');
    expect(output).toContain(REDACTION_MARKER);
  });

  it('removes precise private IPv4 addresses', () => {
    const output = redactText('route via 192.168.0.1 failed');
    expect(output).not.toContain('192.168.0.1');
    expect(output).toContain(REDACTION_MARKER);
  });

  it('removes MAC addresses', () => {
    const output = redactText('peer 3C:22:FB:1A:2B:3C visible');
    expect(output).not.toContain('3C:22:FB:1A:2B:3C');
  });

  it('removes Bluetooth UUIDs', () => {
    const output = redactText(
      'service 0000fff0-0000-1000-8000-00805f9b34fb matched',
    );
    expect(output).not.toContain('0000fff0-0000-1000-8000-00805f9b34fb');
  });

  it('removes assigned credentials', () => {
    const output = redactText('password=hunter2token');
    expect(output).not.toContain('hunter2token');
  });

  it('removes bearer tokens and email addresses', () => {
    const output = redactText(
      'Authorization: Bearer abcdef0123456789 owner@example.com',
    );
    expect(output).not.toContain('abcdef0123456789');
    expect(output).not.toContain('owner@example.com');
  });

  it('removes a bare .local hostname', () => {
    const output = redactText('resolved camera.local for the request');
    expect(output).not.toContain('camera.local');
  });

  it('removes dash-separated MAC addresses and UUIDs', () => {
    const output = redactText(
      'peer 3C-22-FB-1A-2B-3C service 0000fff0-0000-1000-8000-00805f9b34fb',
    );
    expect(output).not.toContain('3C-22-FB-1A-2B-3C');
    expect(output).not.toContain('0000fff0-0000-1000-8000-00805f9b34fb');
  });

  it('removes SSID and serial assignments', () => {
    const output = redactText('ssid: RICOH_GR_123 serial=ABC12345');
    expect(output).not.toContain('RICOH_GR_123');
    expect(output).not.toContain('ABC12345');
  });

  it('removes a POSIX filesystem path', () => {
    const output = redactText(
      'stored at /var/mobile/Media/DCIM/100RICOH/R0001.JPG',
    );
    expect(output).not.toContain('100RICOH');
    expect(output).not.toContain('R0001.JPG');
  });

  it('removes absolute filesystem paths', () => {
    const output = redactText('stored at C:\\Users\\test\\Pictures\\image.dng');
    expect(output).not.toContain('image.dng');
    expect(output).not.toContain('C:\\Users');
  });

  it('collapses whitespace and caps the retained length', () => {
    const output = redactText(`status ok${' '.repeat(4)}received`);
    expect(output).toBe('status ok received');

    const long = redactText('a'.repeat(500));
    expect(long.length).toBeLessThanOrEqual(120);
  });

  it('returns an empty string for non-string input', () => {
    expect(redactText(undefined)).toBe('');
    expect(redactText(null)).toBe('');
  });

  it('removes GPS assignments and decimal coordinate pairs', () => {
    const output = redactText(
      'at gpstimestamp=1712345678 location: 11.111111,22.222222 and lat=33.333 lon=44.444',
    );
    expect(output).not.toContain('11.111111');
    expect(output).not.toContain('22.222222');
    expect(output).not.toContain('33.333');
    expect(output).not.toContain('44.444');
    expect(output).toContain(REDACTION_MARKER);
  });

  it('removes EXIF/GPS key assignments including quoted JSON keys', () => {
    const output = redactText(
      '{"exif": "present"} {"GPSLatitude": 12.3456} geotag=home',
    );
    expect(output).not.toContain('12.3456');
    expect(output).not.toContain('geotag=home');
    expect(output).not.toContain('"exif": "present"');
    expect(output).toContain(REDACTION_MARKER);
  });

  it('removes camera media filenames and extensions even without a path', () => {
    const output = redactText(
      'items R0001.JPG, IMG_0042.raf, clip.MP4, sidecar.HEIC and raw.dng',
    );
    expect(output).not.toContain('R0001.JPG');
    expect(output).not.toContain('IMG_0042.raf');
    expect(output).not.toContain('clip.MP4');
    expect(output).not.toContain('sidecar.HEIC');
    expect(output).not.toContain('raw.dng');
  });
});

describe('containsProhibitedData', () => {
  it('detects a URL that survived a weak redaction path', () => {
    expect(containsProhibitedData('http://camera.local/v1/ping')).toBe(true);
  });

  it('detects a bare private address', () => {
    expect(containsProhibitedData('10.0.0.5')).toBe(true);
  });

  it('returns false for abstract, sanitized text', () => {
    expect(containsProhibitedData('status_class 2xx timing <5s')).toBe(false);
  });

  it('reports the specific offending rule ids', () => {
    const findings = findProhibitedPatterns('http://192.168.0.1/v1/ping');
    expect(findings).toContain('url');
  });

  it.each([
    ['a media filename', 'R0001.JPG', MEDIA_RULE_IDS],
    ['a coordinate pair', '11.111111,22.222222', GPS_RULE_IDS],
    ['a GPS key assignment', 'GPSLatitude: 12.3456', GPS_RULE_IDS],
    ['a bare EXIF/GPS key token', 'exifData', GPS_RULE_IDS],
    ['a latitude assignment', 'lat=33.333333', GPS_RULE_IDS],
  ])(
    'detects prohibited %s with a classifiable rule id',
    (_label, raw, ids) => {
      const findings = findProhibitedPatterns(raw);
      expect(findings.some(ruleId => ids.includes(ruleId))).toBe(true);
    },
  );
});

describe('classifyStatusClass', () => {
  it.each([
    [200, '2xx'],
    [204, '2xx'],
    [404, '4xx'],
    [500, '5xx'],
    [302, 'UNKNOWN'],
    [null, 'UNKNOWN'],
    [Number.NaN, 'UNKNOWN'],
  ])('maps %s to %s', (status, expected) => {
    expect(classifyStatusClass(status as number | null)).toBe(expected);
  });
});

describe('bucketTiming', () => {
  it.each([
    [1200, '<5s'],
    [5000, '5-15s'],
    [15000, '5-15s'],
    [15001, '>15s'],
    [null, 'UNKNOWN'],
  ])('maps %s ms to %s', (ms, expected) => {
    expect(bucketTiming(ms as number | null)).toBe(expected);
  });
});

describe('bucketCount', () => {
  it.each([
    [0, '0'],
    [1, '1-5'],
    [5, '1-5'],
    [6, '6-20'],
    [20, '6-20'],
    [21, '>20'],
    [null, 'UNKNOWN'],
  ])('maps count %s to %s', (count, expected) => {
    expect(bucketCount(count as number | null)).toBe(expected);
  });
});

describe('sanitizeFieldShape', () => {
  it('records field names and types but never values', () => {
    const shape = sanitizeFieldShape({
      model: 'GR III',
      firmware: '2.00',
      power_state: 2,
      has_card: true,
      nested: { secret: 'x' },
      list: [1, 2, 3],
    });

    expect(shape).toEqual([
      { name: 'model', type: 'string' },
      { name: 'firmware', type: 'string' },
      { name: 'power_state', type: 'number' },
      { name: 'has_card', type: 'boolean' },
      { name: 'nested', type: 'object' },
      { name: 'list', type: 'array' },
    ]);
    const serialized = JSON.stringify(shape);
    expect(serialized).not.toContain('GR III');
    expect(serialized).not.toContain('2.00');
  });

  it('returns an empty shape for absent or non-object input', () => {
    expect(sanitizeFieldShape(null)).toEqual([]);
    expect(sanitizeFieldShape(undefined)).toEqual([]);
    expect(sanitizeFieldShape('not-an-object' as never)).toEqual([]);
  });
});

describe('classifyError', () => {
  it('normalizes a timeout without exposing the raw message', () => {
    const error = Object.assign(new Error('connect ETIMEDOUT 192.168.0.1:80'), {
      code: 'ETIMEDOUT',
    });
    expect(classifyError(error)).toBe('TIMEOUT');
  });

  it('normalizes a refused connection', () => {
    expect(
      classifyError(Object.assign(new Error('x'), { code: 'ECONNREFUSED' })),
    ).toBe('CONNECTION_REFUSED');
  });

  it('normalizes an unreachable network', () => {
    expect(classifyError('ENETUNREACH while routing')).toBe(
      'NETWORK_UNREACHABLE',
    );
  });

  it('returns null for no error and UNKNOWN for an unrecognized error', () => {
    expect(classifyError(null)).toBeNull();
    expect(classifyError(new Error('something unusual'))).toBe('UNKNOWN');
  });
});
