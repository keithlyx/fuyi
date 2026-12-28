#!/usr/bin/env node
/**
 * Spike build-identity stamping.
 *
 * Writes `spike/diagnostics/buildInfo.json` with the immutable Git commit SHA,
 * the package version, and an explicit build number. This is the documented,
 * dependency-free way to give the diagnostic harness an exact build identity
 * before a physical run.
 *
 * It never invents identity: if Git metadata or the package version cannot be
 * read, it fails without writing the file. Running this script is the only
 * supported way to populate identity, and it must be run on the exact commit
 * under test, before building/installing the app.
 *
 * Usage:
 *   node scripts/stamp-spike-build.mjs --build <number> [--channel <label>]
 *
 * `--build` is required: the procedure requires an explicit build number, and
 * this script never invents one as a fallback.
 *
 * @format
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = process.cwd();

/*
 * `--build` is mandatory. The procedure requires an explicit build number and
 * a missing value must fail clearly rather than silently defaulting to `1`,
 * which would attach a fabricated identity to a hardware run.
 */
const build = parseArg('--build');
if (build === undefined || build.trim() === '') {
  console.error(
    'Build stamping failed: an explicit --build <number> is required. This script never invents a build number.',
  );
  process.exit(1);
}

const channel = parseArg('--channel') ?? 'spike';

function parseArg(name) {
  const index = process.argv.indexOf(name);
  if (index === -1 || index + 1 >= process.argv.length) {
    return undefined;
  }
  return process.argv[index + 1];
}

function readGitValue(args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    // Capture stderr instead of inheriting it: an expected `git log` failure
    // when no upstream is configured must not print a raw fatal line.
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

let commitSha;
try {
  commitSha = readGitValue(['rev-parse', 'HEAD']);
} catch (error) {
  console.error(
    `Build stamping failed: could not read the Git commit SHA (${error.message}).`,
  );
  process.exit(1);
}

/*
 * The stamp records `HEAD`, so it only describes the exact build under test
 * when the working tree matches that commit. Warn (do not fail) when the tree
 * is dirty or ahead of `HEAD`, because stamping then would attach a commit SHA
 * that does not fully describe the installed build.
 */
let dirty = false;
try {
  dirty = readGitValue(['status', '--porcelain']) !== '';
} catch {
  // Not a work tree with readable status; leave as clean.
}

let ahead = false;
try {
  ahead = readGitValue(['log', '--oneline', '@{upstream}..HEAD']) !== '';
} catch {
  // No upstream configured; commits ahead cannot be detected and are ignored.
}

if (dirty || ahead) {
  console.error(
    'WARNING: the working tree does not match the commit being stamped.',
  );
  if (dirty) {
    console.error(
      '  - Uncommitted changes are present. The recorded commitSha will not describe the uncommitted build.',
    );
  }
  if (ahead) {
    console.error(
      '  - HEAD is ahead of its upstream. Commit and push the reviewed tree before stamping a hardware run.',
    );
  }
  console.error(
    '  - Stamp only from the exact reviewed commit under test, or the hardware result identity will be misleading.',
  );
}

let version;
try {
  const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'));
  version = typeof pkg.version === 'string' ? pkg.version : undefined;
} catch (error) {
  console.error(
    `Build stamping failed: could not read package.json version (${error.message}).`,
  );
  process.exit(1);
}

if (commitSha === '' || version === undefined || version === '') {
  console.error(
    'Build stamping failed: commit SHA and package version are both required.',
  );
  process.exit(1);
}

const output = {
  commitSha,
  version,
  build,
  channel,
};

const target = join(repoRoot, 'spike', 'diagnostics', 'buildInfo.json');
writeFileSync(target, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(
  `Stamped spike build identity into spike/diagnostics/buildInfo.json`,
);
console.log(`  commitSha: ${commitSha}`);
console.log(`  version:   ${version}`);
console.log(`  build:     ${build}`);
console.log(`  channel:   ${channel}`);
