# RICOH-ADAPTER-SPEC-001 independent review evidence

**Task:** `RICOH-ADAPTER-SPEC-001`
**Review:** `RICOH-ADAPTER-SPEC-001-REVIEW-001`
**Review cycle:** 1
**Date:** 2026-09-19
**Reviewer:** reviewer subagent, read-only
**Verdict:** APPROVE after remediation

## Scope

The reviewer inspected:

- `docs/architecture/provisional-adapter-spec.md`
- `docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md`
- `tasks/active/RICOH-ADAPTER-SPEC-001.md`
- `tasks/plan.md`
- `tasks/todo.md`
- `PROJECT_STATUS.md`
- the cited research, licensing, architecture, mock, and hardware-evidence
  documents.

## Findings and resolution

- **M-1, resolved:** ADR-008 previously said `metadata/thumbnail observation`,
  while the operative spec allowed metadata only and prohibited image bytes. The
  ADR now says `metadata-only observation (no image or thumbnail bytes)`.
- **L-1, resolved:** The spec now requires a compile-time/installation kill
  switch; runtime controls may only further restrict the experiment.
- **L-2, resolved:** The task records the actual current branch,
  `feature/ricoh-spike-001`.

No BLOCKING or HIGH findings were reported. The reviewer confirmed that the
package remains documentation-only, introduces no dependency or source reuse,
does not change the capability matrix, and does not satisfy the hardware gate.

## Verification evidence

- `npm run format:check` — PASS.
- `npm run verify` — PASS: 12 suites, 230 tests, lint, typecheck, and secrets
  check all passed.
- `git diff --check` — PASS; only Windows CRLF autocrlf warnings were emitted.

These are repository checks only. They are not hardware evidence and do not
authorize implementation, source reuse, or production support claims.

## Remaining gate

The next decision is human/legal review of the spec-only proposal. A future
implementation task remains separate and blocked pending that decision,
dependency governance, and the physical-camera evidence workflow.
