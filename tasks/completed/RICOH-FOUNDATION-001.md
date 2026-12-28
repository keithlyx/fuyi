---
id: RICOH-FOUNDATION-001
title: Establish React Native foundation and dependency baseline
milestone: PLAN
status: DONE
priority: P0
owner: implementer
branch: feature/ricoh-foundation-001
worktree: D:\WebstormProjects\ricoh
owner_session: foundation-2026-09-19-resume
dependencies: []
objective: Create the smallest reproducible React Native/TypeScript foundation, quality commands, CI baseline, and provisional dependency decisions needed to build the minimal feasibility harness without committing to unverified product behavior.
acceptance_criteria:
  - Selected React Native/framework version and minimum platform matrix are documented from current official compatibility evidence.
  - Dependencies for native transport, persistence, navigation/state, testing, and build are justified or deliberately avoided.
  - Formatting, lint, typecheck, unit/integration test, Android build, and secret/dependency checks have reproducible commands.
  - No protocol or product feature is implemented in this foundation task.
in_scope:
  - Project scaffold, TypeScript configuration, CI quality gates, dependency records.
  - Native-module compatibility assessment.
out_of_scope:
  - Camera adapter, UI feature, physical operation, store signing.
authoritative_documents:
  - PROJECT_BRIEF.md
  - docs/research/platform-constraints.md
  - docs/policies/dependency-governance.md
  - tasks/plan.md
risks:
  - RN/native dependency incompatibility or premature package choice.
verification_requirements:
  - Run all documented foundation commands and record machine evidence.
  - Independent review before any feature task becomes READY.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS_WITH_ENVIRONMENT_LIMITATIONS
review_cycle: 2
created: 2026-09-18
updated: 2026-09-19
---

The planning package and architecture gate were approved by the product owner
on 2026-09-19. The orchestrator claimed this task before delegation. A prior
implementation session was cancelled after leaving a partial foundation in the
assigned worktree; the resumed implementer must inspect and complete that work
without resetting unrelated planning/bootstrap changes. Foundation
dependency installation is authorized only for justified project-scaffold,
quality, test, and build dependencies; camera-protocol/native hardware
packages, credentials, signing, and physical operation remain out of scope.
The foundation provides the build/runtime baseline; the minimal feasibility
harness and physical execution are separate tasks.

Implementation, independent review cycle 2, and deterministic verification are
recorded in `tasks/evidence/foundation-review-cycle-2.md` and
`tasks/evidence/foundation-verification-2026-09-19.md`. Locally executable
quality/security checks pass. Android and iOS builds remain explicit Windows
environment limitations; no platform or hardware support is claimed.
