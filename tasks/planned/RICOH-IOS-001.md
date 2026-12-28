---
id: RICOH-IOS-001
title: Implement iOS Ricoh transport port
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-CONTRACTS-001
  - RICOH-CONNECT-001
  - RICOH-HW-EXEC-001
  - RICOH-FOUNDATION-001
objective: Implement the narrow iOS BLE restoration, hotspot/local-network, local HTTP, permission, and lifecycle port required by the validated protocol slice.
acceptance_criteria:
  - Bluetooth and Local Network authorization are explicit and point-of-use.
  - Hotspot configuration completion is not mistaken for route/reachability.
  - Suspension, restoration, force-quit, and camera sleep produce recoverable domain observations.
  - Native port is cancellable, typed, mockable, and diagnostics are redacted.
in_scope:
  - iOS native port for the declared OS/device matrix, one validated Ricoh slice, integration tests.
out_of_scope:
  - Unverified models/features, guaranteed background transfer, cloud, firmware update.
authoritative_documents:
  - docs/research/platform-constraints.md
  - docs/research/ricoh-protocol-feasibility.md
  - docs/architecture/native-bridge-architecture.md
  - docs/architecture/connection-architecture.md
risks:
  - Hotspot and background URLSession behavior may not reach a camera-only network.
verification_requirements:
  - iOS unit/integration tests plus hardware evidence for exact camera/firmware/phone/OS/build.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked pending contracts, hardware evidence, and dependency approval.
