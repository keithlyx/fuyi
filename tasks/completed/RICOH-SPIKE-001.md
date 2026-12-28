---
id: RICOH-SPIKE-001
title: Build the minimal physical feasibility harness
milestone: IMPLEMENT
status: DONE
priority: P0
owner: implementer
branch: feature/ricoh-spike-001
worktree: D:\WebstormProjects\ricoh
owner_session: spike-2026-09-19-review-followup
dependencies:
  - RICOH-FOUNDATION-001
  - RICOH-HW-001
objective: Create the smallest post-approval diagnostic build needed to execute the physical-camera feasibility procedure, without building the product architecture or a broad simulator around unverified assumptions.
acceptance_criteria:
  - A test build with immutable commit/version identity exposes bounded discovery/pairing, one wake/handoff attempt, manual Wi-Fi fallback, local reachability, basic status, and a bounded media page.
  - The harness produces sanitized step-level observations and cannot claim a capability without explicit hardware evidence.
  - The harness is clearly isolated from the future production CameraAdapter and does not become a hidden product dependency.
  - Android and iOS differences are explicit; unsupported paths return UNKNOWN/ACTION_REQUIRED rather than pretending success.
in_scope:
  - Minimal diagnostic UI/native path required by RICOH-HW-EXEC-001.
  - One safe protocol slice grounded in the research, with no broad endpoint/feature surface.
out_of_scope:
  - Full production UI, durable sync, transfer queue, Looks/Setups, broad simulator, firmware update, or cloud.
authoritative_documents:
  - docs/testing/physical-camera-feasibility-spike.md
  - docs/research/ricoh-protocol-feasibility.md
  - docs/research/platform-constraints.md
  - tasks/plan.md
risks:
  - A provisional harness may expose protocol assumptions that must be discarded or redesigned after hardware results.
verification_requirements:
  - Deterministic harness tests, sanitized build identity, and independent review before hardware execution.
hardware_validation_requirement: REQUIRED_LATER
review_status: PASS
verification_status: PASS_WITH_ENVIRONMENT_LIMITATIONS
review_cycle: 1
created: 2026-09-18
updated: 2026-09-19
---

The foundation task is complete with evidence in
`tasks/evidence/foundation-verification-2026-09-19.md`. The product owner
authorized bounded feasibility-harness dependencies/native code on 2026-09-19.
The orchestrator claimed this task before delegation. A prior implementation
session was cancelled after leaving a partial diagnostic harness in the assigned
worktree; the resumed implementer must inspect and complete that work without
resetting unrelated foundation/planning changes. Production transport, camera
protocol commitments, credentials, signing, publication, and physical camera
execution remain separate human/evidence gates.

Independent review cycle 1 is recorded in
`tasks/evidence/spike-review-cycle-1.md`. It found no BLOCKING/HIGH findings,
but requires M1 (GPS/media filename/EXIF privacy rules), M2 (exact 40-character
commit SHA validation), and M3 (false Git-history recovery wording) before
deterministic verification and any hardware execution. Lower-priority L1-L5
findings are recorded in the same evidence file; L1 must be fixed before
hardware use.

The remediation and follow-up review are recorded in
`tasks/evidence/spike-review-cycle-1-followup.md`. M1-M3 and L1 were verified
fixed; no BLOCKING/HIGH/MEDIUM findings remain. Deterministic verification is
recorded in `tasks/evidence/spike-verification-2026-09-19.md` and passes with
documented environment limitations. Android/iOS toolchain limitations, the
intentionally unstamped build identity, and the separate human hardware gate
remain. No physical camera or platform result is claimed; `RICOH-HW-EXEC-001`
remains human-gated.
