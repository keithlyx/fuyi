---
id: RICOH-ANDROID-001
title: Implement Android Ricoh transport port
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
objective: Implement the narrow Android BLE, camera-Wi-Fi association, selected-network binding, local HTTP, permissions, and lifecycle port required by the validated protocol slice.
acceptance_criteria:
  - BLE and Wi-Fi permissions are version-aware and requested at point of use.
  - Camera HTTP requests are bound to the selected local network and cannot silently fall back to cellular/default internet routing.
  - Association, route availability, reachability, camera sleep, and process death are separate observations.
  - Native port is cancellable, typed, mockable, and diagnostics are redacted.
in_scope:
  - Android native port for the declared API/device matrix, one validated Ricoh slice, integration tests.
out_of_scope:
  - Unverified models/features, broad background guarantees, cloud, firmware update.
authoritative_documents:
  - docs/research/platform-constraints.md
  - docs/research/ricoh-protocol-feasibility.md
  - docs/architecture/native-bridge-architecture.md
  - docs/architecture/connection-architecture.md
risks:
  - OEM/API local-network and background behavior differs.
verification_requirements:
  - Android unit/integration tests plus hardware evidence for exact camera/firmware/phone/API/build.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked pending contracts, hardware evidence, and dependency approval.
