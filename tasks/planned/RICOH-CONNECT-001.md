---
id: RICOH-CONNECT-001
title: Build mock connection state vertical slice
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-CONTRACTS-001
objective: Make the explicit connection state machine observable through a minimal accessible UI using the mock camera before platform transport integration.
acceptance_criteria:
  - Detailed state transitions and bounded retry/cancellation are deterministic.
  - UI exposes only simplified states plus actionable recovery, while diagnostics retain sanitized phase data.
  - Sleep, timeout, permission, Wi-Fi, and process-restart mock scenarios are covered.
in_scope:
  - Connection coordinator, mock transport integration, minimal status indicator, state tests.
out_of_scope:
  - Real camera transport, full navigation/design system, media gallery.
authoritative_documents:
  - docs/architecture/connection-architecture.md
  - docs/product/user-journeys.md
  - docs/testing/test-strategy.md
  - docs/adr/ADR-003-explicit-connection-state-machine.md
risks:
  - Mock states may conceal native lifecycle differences.
verification_requirements:
  - Unit/integration/UI tests and accessibility state review; no hardware claim.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until contracts and human approval are complete.
