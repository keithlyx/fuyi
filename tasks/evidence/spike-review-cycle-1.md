# RICOH-SPIKE-001 Independent Review — Cycle 1

Date: 2026-09-19
Reviewer: independent reviewer agent
Task: `RICOH-SPIKE-001`
Worktree: `D:\WebstormProjects\ricoh`
Branch: `feature/ricoh-spike-001`
Reviewed HEAD: `701e4721f3f0d151bbabb7672faee2b6c4d3393b`
Verdict: `PASS_WITH_REQUIRED_FIXES`
Blocking/high findings: 0
Review cycle: 1 of 2 permitted meaningful blocking/high cycles

## Scope and identity

The reviewer inspected the working tree on top of the bootstrap HEAD. The
foundation and spike implementation remain uncommitted; `buildInfo.json` is
intentionally unstamped. No files were modified by the reviewer. No accidental
spike-scope leakage was identified in the known pre-existing planning,
foundation, or repository-control changes.

## Required findings

### M1 — Privacy audit misses GPS, media filenames, and EXIF content

Evidence: `spike/diagnostics/redaction.ts:39-73` has no GPS-coordinate,
media-filename/extension, or EXIF rule. `spike/diagnostics/record.ts:114-115`
hardcodes `photographsShared: 'NO'` and `gpsShared: 'NO'`. The procedure
prohibits retaining or sharing EXIF/GPS/filenames
(`docs/testing/physical-camera-feasibility-spike.md:56-63`). Current default
transport has no leak path, but a future transport detail field could bypass
the claimed fail-closed audit.

Required remediation before any sanctioned transport is wired: add structural
rules for GPS assignments and coordinate pairs, camera media extensions, and
EXIF/GPS key tokens; derive the relevant privacy sub-flags from the same rule
classes or otherwise fail closed. Add regression tests.

### M2 — Commit identity accepts short SHAs

Evidence: `spike/diagnostics/buildIdentity.ts:48` accepts
`/^[0-9a-f]{7,40}$/i`; tests currently institutionalize short SHA acceptance.
The procedure requires an exact immutable commit SHA
(`docs/testing/physical-camera-feasibility-spike.md:158-163`).

Required remediation: require exactly 40 hexadecimal characters and update
tests. The stamp script already writes the full SHA.

### M3 — Documentation makes a false Git-recovery claim

Evidence: `docs/testing/feasibility-harness.md:57-59` and `App.tsx:10-11`
claim the foundation placeholder root is recoverable from Git history. The
reviewer verified that `App.tsx`, `package.json`, and `index.js` are not in
the current Git history.

Required remediation: replace the claim with the accurate reviewed-worktree /
evidence wording or remove it.

## Lower-priority findings

- L1: `scripts/stamp-spike-build.mjs:112` defaults omitted `--build` to `1`;
  make the build number explicit before hardware use.
- L2: `spike/DiagnosticHarnessScreen.tsx:61-80` swallows future transport
  rejections; render an explicit `ERROR` result when a real transport exists.
- L3: `__tests__/spike/buildIdentity.test.ts:147-170` conditionally accepts
  either stamped or unstamped repository state; strengthen as a CI repository
  guard if useful.
- L4: `spike/diagnostics/coordinator.ts:355-382` reports an unbound,
  over-limit media response as `PARTIAL` rather than prioritizing
  `ACTION_REQUIRED`; no false success occurs.
- L5: `spike/diagnostics/operations.ts:61` has a redundant conditional in its
  `satisfies` expression.

These are not current blocking/high findings. L1 should be addressed before
hardware execution; L2-L5 may be handled in the remediation pass when they can
be fixed without broadening scope.

## Acceptance assessment

- Six bounded operations: PASS.
- No success without observed route-bound evidence: PASS.
- Identity gate and no invented values: PASS with M2 required.
- Explicit platform and association/reachability distinction: PASS.
- Sanitized records and privacy boundary: PASS with M1 required.
- Isolation from production architecture, guessed endpoints, copied code, and
  unauthorized dependencies: PASS.

## Verification evidence

Reviewer re-ran:

- `npm test`: PASS — 9 suites, 144 tests.
- `npm run verify`: PASS — format check, lint, typecheck, test, and secrets
  check.
- `git diff --check`: PASS; CRLF normalization warnings remain known.
- `npm run deps:audit`: unavailable in the reviewer permission environment;
  deterministic verification must run it.
- Git identity/status inspection confirmed the dirty, uncommitted tree and
  intentional unstamped build identity.

Android/iOS builds remain unavailable on this Windows host because Android SDK
environment/tools and Xcode are absent. No hardware result was claimed.

## Gate decision

The implementation is not ready for final deterministic verification or human
hardware execution until M1-M3 are remediated. After remediation, rerun
independent review (cycle 1 follow-up), then run deterministic verification,
including `npm run deps:audit`, before any hardware operation.
