---
id: RICOH-SETUPS-001
title: Implement partial reusable shooting Setups
milestone: IMPLEMENT
status: BLOCKED
priority: P2
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-LOOKS-001
  - RICOH-SHOOT-001
objective: Represent broader reusable camera configurations with explicit automatic support and manual-change instructions.
acceptance_criteria:
  - Setup fields are sourced from verified model/firmware capability evidence.
  - Apply reports supported, failed, unsupported, and manual-required fields independently.
  - Partial application is safe, repeatable, and never claims unsupported values were applied.
in_scope:
  - Setup versioning, compatibility display, supported-field application, manual guidance.
out_of_scope:
  - Cross-brand configurations, undocumented writes, automatic firmware changes.
authoritative_documents:
  - docs/product/prd.md
  - docs/research/capability-matrix.md
  - docs/architecture/persistence-architecture.md
  - docs/adr/ADR-002-capability-driven-camera-adapter.md
risks:
  - Many camera settings may be read-only or unavailable through the independent protocol.
verification_requirements:
  - Unit/mapping/UI tests and per-model hardware evidence for each writable field.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until Looks and setting capability evidence are complete.
