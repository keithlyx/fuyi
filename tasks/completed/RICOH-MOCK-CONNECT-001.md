---
id: RICOH-MOCK-CONNECT-001
title: Build the synthetic connection and recovery state slice
milestone: IMPLEMENT
status: DONE
priority: P1
owner: implementer
branch: feature/ricoh-spike-001
worktree: D:\WebstormProjects\ricoh
owner_session: mock-connect-2026-09-19-review
dependencies:
  - RICOH-MOCK-001
objective: Exercise the approved simplified connection states, bounded retry/cancellation, and actionable recovery behavior over synthetic scenarios without integrating a real camera or protocol.
acceptance_criteria:
  - Deterministic state transitions cover discovery, connecting, action required, recovering, connected-synthetic, cancellation, timeout, sleep, permission denial, and process interruption.
  - User-facing state labels remain simplified and explicitly synthetic; detailed diagnostics retain only sanitized phase/category data.
  - Retry count and cancellation are bounded and deterministic; no transition implies Ricoh reachability or support.
  - Unit/integration tests and accessibility/state-output checks pass with no native or runtime dependency.
in_scope:
  - Isolated synthetic coordinator and test surface built on `RICOH-MOCK-001`.
  - Deterministic state/recovery tests.
out_of_scope:
  - Real transport, production UI integration, persistence, media gallery, capability-matrix updates, hardware execution, and protocol claims.
authoritative_documents:
  - docs/architecture/mock-only-track-spec.md
  - docs/architecture/connection-architecture.md
  - docs/adr/ADR-003-explicit-connection-state-machine.md
  - docs/adr/ADR-007-protocol-agnostic-mock-only-track.md
  - docs/testing/test-strategy.md
risks:
  - Synthetic lifecycle behavior may conceal native OS differences and must not be presented as platform evidence.
verification_requirements:
  - Focused mock tests, full deterministic checks, independent review, and explicit synthetic-output inspection.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS
review_cycle: 0
created: 2026-09-19
updated: 2026-09-19
---

`RICOH-MOCK-001` is reviewed and verified. Implementation, independent review,
and deterministic verification for this task are recorded in
`tasks/evidence/mock-connect-review-cycle-1.md` and
`tasks/evidence/mock-connect-verification-2026-09-19.md`. This task remains
separate from the production `RICOH-CONNECT-001` task and cannot unblock real
camera work.

No physical camera, platform transport, or capability result is claimed. The
optional low findings remain non-gating follow-ups.
