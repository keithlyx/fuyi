/**
 * Transport-seam and operation-catalog tests.
 *
 * Prove the default runtime transport performs no protocol call and returns
 * honest ACTION_REQUIRED-class outcomes, and that the media page is clamped to
 * the procedure bound.
 *
 * @format
 */

import {
  clampMediaPageSize,
  MAX_MEDIA_PAGE_SIZE,
} from '../../spike/diagnostics/operations';
import { createUnavailableTransport } from '../../spike/diagnostics/transport';

describe('createUnavailableTransport', () => {
  const transport = createUnavailableTransport();

  it('declares that it cannot attempt a local route', () => {
    expect(transport.canAttemptLocalRoute).toBe(false);
  });

  it('documents why the default transport performs no call: candidate endpoints are not a contract', () => {
    expect(transport.id).not.toHaveLength(0);
    expect(transport.description).toContain('COMMUNITY-DOCUMENTED');
    expect(transport.description).toContain('not treated as a contract');
  });

  it('reports an unobserved failure for reachability rather than a result', async () => {
    const result = await transport.probeReachability();
    expect(result.observed).toBe(false);
    if (!result.observed) {
      expect(result.routeBound).toBeNull();
      expect(result.transport).toBe('NONE');
    }
  });

  it('reports an unobserved failure for status rather than a result', async () => {
    const result = await transport.readBasicStatus();
    expect(result.observed).toBe(false);
  });

  it('reports an unobserved failure for a bounded media page and names the bound', async () => {
    const result = await transport.listBoundedMediaPage(MAX_MEDIA_PAGE_SIZE);
    expect(result.observed).toBe(false);
    if (!result.observed) {
      expect(result.detail).toContain(String(MAX_MEDIA_PAGE_SIZE));
    }
  });
});

describe('clampMediaPageSize', () => {
  it.each([
    [5, 5],
    [10, 5],
    [1, 1],
    [0, 1],
    [-3, 1],
    [2.9, 2],
    [Number.NaN, 1],
  ])('clamps %s to %s', (requested, expected) => {
    expect(clampMediaPageSize(requested)).toBe(expected);
  });
});
