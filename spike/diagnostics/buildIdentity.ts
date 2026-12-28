/**
 * Build identity resolution for the diagnostic harness.
 *
 * NON-PRODUCTION / SPIKE BOUNDARY.
 *
 * The physical procedure requires an immutable commit SHA, application
 * version, and build number before a run may execute. This module never
 * invents those values: anything absent, blank, or placeholder-like is
 * reported as explicit `MISSING` identity and the coordinator must return
 * `NOT_RUN` rather than fabricate a run.
 *
 * @format
 */

import buildInfo from './buildInfo.json';

import type {
  BuildIdentity,
  BuildIdentityField,
  BuildIdentityInput,
} from './types';

/** Global injection point a native/build step may populate with identity. */
export const SPIKE_BUILD_IDENTITY_GLOBAL =
  '__RICOH_SPIKE_BUILD_IDENTITY__' as const;

/**
 * Placeholder tokens that must be treated as absent identity. These are the
 * exact words the procedure forbids as stand-ins for a real value.
 */
const PLACEHOLDER_TOKENS = new Set([
  'unknown',
  'latest',
  'n/a',
  'na',
  'none',
  'null',
  'undefined',
  'todo',
  'tbd',
  'replace_me',
  'placeholder',
  '<immutable commit sha>',
  '<application version>',
  '<application build number/channel>',
]);

/*
 * The procedure requires an exact, immutable commit SHA, so only a full
 * 40-character hexadecimal Git object name is accepted. Abbreviated SHAs,
 * over-long strings, branch names, and placeholders are all treated as
 * missing rather than guessed or widened.
 */
const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;

function normalize(value: string | null | undefined): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (PLACEHOLDER_TOKENS.has(trimmed.toLowerCase())) {
    return null;
  }
  return trimmed;
}

/**
 * Resolve a raw identity input into an explicit present-or-missing result.
 *
 * A commit SHA must be exactly 40 hexadecimal characters; a value that is
 * present but malformed, abbreviated, or over-long is treated as missing so it
 * cannot masquerade as an immutable build identity.
 */
export function resolveBuildIdentity(input: BuildIdentityInput): BuildIdentity {
  const commitSha = normalize(input.commitSha);
  const version = normalize(input.version);
  const build = normalize(input.build);
  const channel = normalize(input.channel);

  const missing: BuildIdentityField[] = [];
  if (commitSha === null || !COMMIT_SHA_PATTERN.test(commitSha)) {
    missing.push('commitSha');
  }
  if (version === null) {
    missing.push('version');
  }
  if (build === null) {
    missing.push('build');
  }

  if (missing.length > 0) {
    return { status: 'MISSING', missing, supplied: input };
  }

  return {
    status: 'PRESENT',
    commitSha: commitSha as string,
    version: version as string,
    build: build as string,
    channel,
  };
}

/** Read-only source of build identity. Implementations must be immutable. */
export interface BuildIdentitySource {
  read(): BuildIdentityInput;
}

/** Identity source backed by a frozen, caller-supplied value. */
export function createStaticBuildIdentitySource(
  input: BuildIdentityInput,
): BuildIdentitySource {
  const frozen: BuildIdentityInput = Object.freeze({ ...input });
  return Object.freeze({
    read: (): BuildIdentityInput => frozen,
  });
}

/**
 * Read identity injected by the build/native layer. Returns an empty input
 * when nothing was supplied, which resolves to `MISSING` rather than a guess.
 */
export function readInjectedBuildIdentity(): BuildIdentityInput {
  const holder = globalThis as unknown as Record<string, unknown>;
  const injected = holder[SPIKE_BUILD_IDENTITY_GLOBAL];
  if (injected == null || typeof injected !== 'object') {
    return {};
  }
  const record = injected as Record<string, unknown>;
  const pick = (key: string): string | null =>
    typeof record[key] === 'string' ? (record[key] as string) : null;
  return {
    commitSha: pick('commitSha'),
    version: pick('version'),
    build: pick('build'),
    channel: pick('channel'),
  };
}

/**
 * Identity read from the versioned `buildInfo.json`. The file is checked in
 * with null fields and is populated only by the documented
 * `npm run spike:stamp` command at build time. It is a second, explicit
 * injection point for platforms that cannot set the runtime global.
 */
export function readStampedBuildIdentity(): BuildIdentityInput {
  const stamp = buildInfo as BuildIdentityInput;
  return {
    commitSha: stamp.commitSha ?? null,
    version: stamp.version ?? null,
    build: stamp.build ?? null,
    channel: stamp.channel ?? null,
  };
}

/**
 * Runtime identity source. It prefers a runtime-injected global and then the
 * stamped build file. It has no fallback that could fabricate a value: a real
 * build must inject identity, otherwise the harness reports missing identity
 * and refuses to claim a run.
 */
export function createRuntimeBuildIdentitySource(): BuildIdentitySource {
  return Object.freeze({
    read(): BuildIdentityInput {
      const injected = readInjectedBuildIdentity();
      if (
        injected.commitSha != null ||
        injected.version != null ||
        injected.build != null
      ) {
        return injected;
      }
      return readStampedBuildIdentity();
    },
  });
}
