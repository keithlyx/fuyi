#!/usr/bin/env node
/**
 * Foundation secret check.
 *
 * A small, dependency-free scanner that fails when files in the repository
 * look like they contain credentials or signing material. This complements
 * `.gitignore` rules; ignore rules are not a substitute for scanning.
 *
 * Scope: tracked and untracked working-tree files under the repository root,
 * excluding generated/vendored output. It is intentionally conservative and
 * only reports high-signal patterns. It is not a full secret-scanning product
 * and does not replace a hosted scanner in CI.
 *
 * @format
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const repoRoot = process.cwd();

const EXCLUDED_DIRS = new Set([
  '.git',
  'node_modules',
  'coverage',
  'vendor',
  'android',
  'ios',
  '.gradle',
  '.idea',
  '.vscode',
]);

const MAX_FILE_BYTES = 2 * 1024 * 1024;

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.ttf',
  '.otf',
  '.jar',
  '.keystore',
  '.jks',
  '.p12',
  '.pfx',
  '.zip',
  '.woff',
  '.woff2',
]);

/** @type {{ id: string, description: string, pattern: RegExp }[]} */
const RULES = [
  {
    id: 'private-key-block',
    description: 'PEM private key material',
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/g,
  },
  {
    id: 'aws-access-key-id',
    description: 'AWS access key id',
    pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  },
  {
    id: 'google-api-key',
    description: 'Google API key',
    pattern: /\bAIza[0-9A-Za-z_-]{35}\b/g,
  },
  {
    id: 'github-token',
    description: 'GitHub token',
    pattern: /\bgh[pousr]_[0-9A-Za-z]{36,}\b/g,
  },
  {
    id: 'slack-token',
    description: 'Slack token',
    pattern: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g,
  },
  {
    id: 'generic-assigned-secret',
    description: 'Assigned password/secret/token literal',
    pattern:
      /(?:password|passwd|secret|api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*['"][^'"\s]{8,}['"]/gi,
  },
];

/** Paths that intentionally contain documentation examples, not real secrets. */
const ALLOWLISTED_PATHS = new Set([
  'scripts/check-secrets.mjs',
  'PROJECT_STATUS.md',
]);

function listWorkingTreeFiles() {
  const output = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  return output.split('\0').filter(entry => entry.length > 0);
}

function shouldSkip(relativePath) {
  const segments = relativePath.split(/[\\/]/);
  if (segments.some(segment => EXCLUDED_DIRS.has(segment))) {
    return true;
  }
  if (ALLOWLISTED_PATHS.has(relativePath.replace(/\\/g, '/'))) {
    return true;
  }
  return BINARY_EXTENSIONS.has(extname(relativePath).toLowerCase());
}

/** @type {{ file: string, line: number, rule: string, description: string }[]} */
const findings = [];

for (const relativePath of listWorkingTreeFiles()) {
  if (shouldSkip(relativePath)) {
    continue;
  }

  const absolutePath = join(repoRoot, relativePath);
  let stats;
  try {
    stats = statSync(absolutePath);
  } catch {
    continue;
  }
  if (!stats.isFile() || stats.size > MAX_FILE_BYTES) {
    continue;
  }

  let contents;
  try {
    contents = readFileSync(absolutePath, 'utf8');
  } catch {
    continue;
  }

  const lines = contents.split(/\r?\n/);
  for (const rule of RULES) {
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      rule.pattern.lastIndex = 0;
      if (rule.pattern.test(line)) {
        findings.push({
          file: relativePath,
          line: index + 1,
          rule: rule.id,
          description: rule.description,
        });
      }
    }
  }
}

if (findings.length > 0) {
  console.error('Secret check failed. Potential secrets found:');
  for (const finding of findings) {
    console.error(
      `  ${finding.file}:${finding.line} [${finding.rule}] ${finding.description}`,
    );
  }
  console.error(
    '\nRemove the material, rotate anything that was committed, and never invent credentials.',
  );
  process.exit(1);
}

console.log('Secret check passed: no high-signal secret patterns found.');
