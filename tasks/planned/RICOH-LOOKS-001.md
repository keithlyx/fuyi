---
id: RICOH-LOOKS-001
title: Implement verified model-aware Looks
milestone: IMPLEMENT
status: BLOCKED
priority: P1
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-SHOOT-001
  - RICOH-CONTRACTS-001
objective: Provide versioned reusable Ricoh Image Control Looks only for researched and hardware-verified fields and operations.
acceptance_criteria:
  - Schema uses actual Ricoh parameter names/ranges only; unsupported/unknown fields remain explicit.
  - Create/edit/duplicate/version/import/export behavior is local-first and tested.
  - Camera read/write is capability-gated and partial support explains manual changes.
in_scope:
  - Looks domain model, editor, versioning, verified mappings, import/export format.
out_of_scope:
  - Invented controls, generic brand parameters, community feed, cloud discovery.
authoritative_documents:
  - docs/product/prd.md
  - docs/research/capability-matrix.md
  - docs/architecture/persistence-architecture.md
  - docs/adr/ADR-002-capability-driven-camera-adapter.md
risks:
  - Write capability may be limited to GR IV/firmware combinations.
verification_requirements:
  - Mapping tests, accessibility/UI tests, and exact-model hardware read/write evidence.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until parameter research and hardware evidence are sufficient.
