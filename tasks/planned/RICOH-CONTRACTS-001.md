---
id: RICOH-CONTRACTS-001
title: Define camera contracts and capability model
milestone: SPECIFY
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-FOUNDATION-001
  - RICOH-HW-EXEC-001
objective: Define testable TypeScript-facing CameraAdapter, transport observations, normalized errors, capability records, and mock-camera scenarios without inventing Ricoh behavior.
acceptance_criteria:
  - Contracts separate discovery, BLE, Wi-Fi association, route-bound reachability, status, media, transfer, shooting, and configuration.
  - Capability status and evidence quality are independent and keyed by model, firmware, platform, and OS where needed.
  - Mock scenarios cover success, sleep, disconnect, Wi-Fi failure, timeout, malformed response, partial transfer, and large libraries.
  - UI/domain code has no endpoint paths or scattered model checks.
in_scope:
  - Domain types, adapter boundary, normalized error taxonomy, fixture schema, mock contract tests.
out_of_scope:
  - Real BLE/Wi-Fi implementation, final database package, remote control writes.
authoritative_documents:
  - docs/architecture/overview.md
  - docs/research/capability-matrix.md
  - docs/testing/test-strategy.md
  - docs/adr/ADR-002-capability-driven-camera-adapter.md
risks:
  - Contracts may encode unverified protocol assumptions.
verification_requirements:
  - Contract tests, typecheck, mock failure scenario tests, independent review.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked pending approval and the first hardware evidence update.
