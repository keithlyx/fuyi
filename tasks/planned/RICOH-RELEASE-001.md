---
id: RICOH-RELEASE-001
title: Prepare beta and store release package
milestone: SHIP PREPARATION
status: BLOCKED
priority: P1
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-HARDEN-001
objective: Prepare human-reviewable Android/iOS beta and store-readiness artifacts with support matrix, privacy disclosures, signing, rollout, and rollback plans.
acceptance_criteria:
  - Internal/closed testing and TestFlight procedures identify exact build/commit and hardware support.
  - Permission declarations, privacy/data-safety documentation, accessibility, diagnostics, support, and rollback materials are complete.
  - Signing credentials and store publication remain outside the repository and explicitly human-gated.
  - No release claim exceeds capability/hardware evidence.
in_scope:
  - Release checklist, CI/build evidence, store metadata checklist, beta support, rollout/rollback documentation.
out_of_scope:
  - Creating credentials, signing, publishing, deployment, or final legal approval.
authoritative_documents:
  - docs/deployment/release-strategy.md
  - docs/testing/hardware-evidence-strategy.md
  - docs/architecture/privacy-security-architecture.md
  - docs/risk-register.md
risks:
  - Store/platform policy or signing infrastructure unavailable.
verification_requirements:
  - Build/store checklist review, security/privacy review, human approval before signing/publication.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until hardening and all human release gates are complete.
