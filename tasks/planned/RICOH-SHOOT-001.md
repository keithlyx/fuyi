---
id: RICOH-SHOOT-001
title: Add capability-gated remote shutter and live view
milestone: IMPLEMENT
status: BLOCKED
priority: P1
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-ALPHA-UX-001
  - RICOH-CONTRACTS-001
objective: Add remote shutter first, then only verified live view/controls for exact supported combinations.
acceptance_criteria:
  - UI renders only capabilities supported by exact model/firmware/platform evidence.
  - Remote shutter has recovery tests for sleep/disconnect and no implied live view/control support.
  - Live view and exposure/focus controls remain separately gated and cancellable.
in_scope:
  - Shutter vertical slice and optional verified live view/control slices.
out_of_scope:
  - Undocumented firmware update, broad camera settings, unsupported variants.
authoritative_documents:
  - docs/product/prd.md
  - docs/research/capability-matrix.md
  - docs/architecture/overview.md
  - docs/testing/hardware-evidence-strategy.md
risks:
  - Official app capability may not map to independent protocol support.
verification_requirements:
  - Per-model/firmware hardware procedures and unit/UI/recovery tests.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until Alpha and capability evidence support a narrow operation.
