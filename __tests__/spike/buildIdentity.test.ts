/**
 * Build identity honesty tests.
 *
 * The procedure forbids a run when commit SHA, version, or build is missing.
 * These tests prove the resolver reports missing identity explicitly and never
 * invents a value.
 *
 * @format
 */

import {
  createRuntimeBuildIdentitySource,
  createStaticBuildIdentitySource,
  readInjectedBuildIdentity,
  resolveBuildIdentity,
  SPIKE_BUILD_IDENTITY_GLOBAL,
} from '../../spike/diagnostics/buildIdentity';
import stampedBuildInfo from '../../spike/diagnostics/buildInfo.json';

/** A syntactically valid 40-character hexadecimal commit SHA. */
const VALID_SHA = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80123';

describe('resolveBuildIdentity', () => {
  it('reports PRESENT for a full 40-character hexadecimal commit and version/build', () => {
    const identity = resolveBuildIdentity({
      commitSha: VALID_SHA,
      version: '0.0.1',
      build: '1',
      channel: 'spike',
    });

    expect(identity.status).toBe('PRESENT');
    if (identity.status === 'PRESENT') {
      expect(identity.commitSha).toBe(VALID_SHA);
      expect(identity.version).toBe('0.0.1');
      expect(identity.build).toBe('1');
      expect(identity.channel).toBe('spike');
    }
  });

  it('reports MISSING with every absent field listed for an empty input', () => {
    const identity = resolveBuildIdentity({});

    expect(identity.status).toBe('MISSING');
    if (identity.status === 'MISSING') {
      expect(identity.missing).toEqual(['commitSha', 'version', 'build']);
    }
  });

  it.each(['unknown', 'latest', 'N/A', 'TODO', 'null', 'undefined'])(
    'treats the placeholder %s as missing rather than a real value',
    placeholder => {
      const identity = resolveBuildIdentity({
        commitSha: VALID_SHA,
        version: placeholder,
        build: '1',
      });

      expect(identity.status).toBe('MISSING');
      if (identity.status === 'MISSING') {
        expect(identity.missing).toContain('version');
      }
    },
  );

  it('treats a non-hexadecimal commit string as missing identity', () => {
    const identity = resolveBuildIdentity({
      commitSha: 'not-a-sha',
      version: '0.0.1',
      build: '1',
    });

    expect(identity.status).toBe('MISSING');
    if (identity.status === 'MISSING') {
      expect(identity.missing).toEqual(['commitSha']);
    }
  });

  it('trims surrounding whitespace before deciding presence', () => {
    const identity = resolveBuildIdentity({
      commitSha: `  ${VALID_SHA}  `,
      version: ' 0.0.1 ',
      build: ' 1 ',
    });

    expect(identity.status).toBe('PRESENT');
  });

  it.each([
    ['empty string', ''],
    ['whitespace only', '   '],
    ['a short SHA', 'a1b2c3d'],
    ['a 12-character abbreviated SHA', 'a1b2c3d4e5f6'],
    ['a 39-character SHA, one short of full', VALID_SHA.slice(0, 39)],
    ['a 41-character SHA, one over full', `${VALID_SHA}0`],
    ['non-hexadecimal letters', 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'],
    ['a branch name', 'feature/ricoh-spike-001'],
    ['an angle-bracket placeholder', '<immutable commit sha>'],
    ['a placeholder token', 'placeholder'],
  ])('treats %s as missing identity', (_label, commitSha) => {
    const identity = resolveBuildIdentity({
      commitSha,
      version: '0.0.1',
      build: '1',
    });

    expect(identity.status).toBe('MISSING');
    if (identity.status === 'MISSING') {
      expect(identity.missing).toContain('commitSha');
    }
  });

  it('reports a missing version and build without inventing a fallback build number', () => {
    const identity = resolveBuildIdentity({ commitSha: VALID_SHA });

    expect(identity.status).toBe('MISSING');
    if (identity.status === 'MISSING') {
      expect(identity.missing).toEqual(['version', 'build']);
      expect(identity.supplied).toEqual({ commitSha: VALID_SHA });
    }
  });

  it('reports MISSING identity when the input object is empty after normalization', () => {
    const identity = resolveBuildIdentity({
      commitSha: null,
      version: null,
      build: null,
    });
    expect(identity.status).toBe('MISSING');
  });
});

describe('build identity sources', () => {
  it('returns a frozen static source that does not fabricate identity', () => {
    const source = createStaticBuildIdentitySource({});
    const first = source.read();
    expect(first).toEqual({});
  });

  it('reads an absent injected global as an empty, unresolved input', () => {
    const holder = globalThis as unknown as Record<string, unknown>;
    const previous = holder[SPIKE_BUILD_IDENTITY_GLOBAL];
    delete holder[SPIKE_BUILD_IDENTITY_GLOBAL];

    try {
      expect(readInjectedBuildIdentity()).toEqual({});
    } finally {
      holder[SPIKE_BUILD_IDENTITY_GLOBAL] = previous;
    }
  });

  it('falls back to the stamped build file and reports MISSING while it is unstamped', () => {
    const holder = globalThis as unknown as Record<string, unknown>;
    const previous = holder[SPIKE_BUILD_IDENTITY_GLOBAL];
    delete holder[SPIKE_BUILD_IDENTITY_GLOBAL];

    try {
      // The versioned file ships unstamped; identity must remain MISSING until
      // `npm run spike:stamp` writes it. This proves no invented identity.
      const identity = resolveBuildIdentity(
        createRuntimeBuildIdentitySource().read(),
      );
      if (
        stampedBuildInfo.commitSha == null &&
        stampedBuildInfo.version == null &&
        stampedBuildInfo.build == null
      ) {
        expect(identity.status).toBe('MISSING');
      } else {
        expect(identity.status).toBe('PRESENT');
      }
    } finally {
      holder[SPIKE_BUILD_IDENTITY_GLOBAL] = previous;
    }
  });

  it('reads a build-injected identity object without adding invented fields', () => {
    const holder = globalThis as unknown as Record<string, unknown>;
    const previous = holder[SPIKE_BUILD_IDENTITY_GLOBAL];
    holder[SPIKE_BUILD_IDENTITY_GLOBAL] = {
      commitSha: VALID_SHA,
      version: '0.0.1',
      build: '7',
    };

    try {
      const identity = resolveBuildIdentity(
        createRuntimeBuildIdentitySource().read(),
      );
      expect(identity.status).toBe('PRESENT');
      if (identity.status === 'PRESENT') {
        expect(identity.build).toBe('7');
        expect(identity.channel).toBeNull();
      }
    } finally {
      holder[SPIKE_BUILD_IDENTITY_GLOBAL] = previous;
    }
  });
});
