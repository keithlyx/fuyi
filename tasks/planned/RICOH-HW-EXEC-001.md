---
id: RICOH-HW-EXEC-001
title: Execute the physical-camera feasibility spike
milestone: VERIFY
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-HW-001
  - RICOH-SPIKE-001
objective: Have the human hardware operator execute the approved feasibility procedures on the minimal harness and return sanitized evidence for the exact camera/firmware/phone/OS/build combinations.
acceptance_criteria:
  - Baseline and required interruption cases are executed or explicitly returned NOT_RUN/PARTIAL with reasons.
  - Results contain exact app commit/build, model, firmware, phone, OS/API, step-level expected/actual, sanitized logs, and follow-up.
  - Capability matrix, architecture assumptions, fixtures, and risk register are updated only from explicit evidence.
  - No credentials, private media, GPS, serials, MACs, SSIDs, or raw payloads enter shared evidence.
in_scope:
  - Human operation of the physical-camera feasibility procedure on available standard GR III/GR IIIx first, then other variants as available.
  - Android/iOS baseline and bounded lifecycle follow-ups.
out_of_scope:
  - Unapproved destructive camera actions, firmware changes, broad protocol reverse engineering, or product release claims.
authoritative_documents:
  - docs/testing/physical-camera-feasibility-spike.md
  - docs/testing/hardware-evidence-strategy.md
  - docs/research/capability-matrix.md
  - .opencode/commands/hardware-result.md
risks:
  - Camera, firmware, phone, or OS combinations may be unavailable; those rows remain UNKNOWN.
verification_requirements:
  - Human evidence through the hardware-result workflow; independent review of updates; no inferred pass.
hardware_validation_requirement: REQUIRED_NOW
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-19
---

Blocked by the human approval gate, operator/device availability, a reviewed
application commit/build, and supported Android/iOS build environments. The
minimal harness and deterministic gate are complete. Readiness and required
inputs are recorded in `tasks/evidence/hardware-readiness-2026-09-19.md`.
The first requested run is `RICOH-HW-001-BASE-ANDROID` on a standard GR III;
exact firmware, phone/OS, operator approval, and build environment remain to be
provided.
This is the only planned task that intentionally requires a real
physical-camera operation.
