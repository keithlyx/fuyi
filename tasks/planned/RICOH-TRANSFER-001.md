---
id: RICOH-TRANSFER-001
title: Implement durable transfer queue and integrity
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-SYNC-001
  - RICOH-PERSIST-001
objective: Transfer selected media through a durable per-item queue with retries, partial-file integrity, atomic promotion, and restart reconciliation.
acceptance_criteria:
  - Queue states and per-item progress survive app restart and isolate failures.
  - `.part` files, expected/actual length, optional checksum, and atomic promotion prevent false completed assets.
  - Duplicate prevention and retry/resume behavior are explicit; unsupported resume restarts safely.
  - Background behavior is only advertised where OS and hardware evidence permits.
in_scope:
  - Queue worker, streaming file contract, integrity, retries, cancellation, restart tests.
out_of_scope:
  - Cloud upload, broad background guarantees, photo editing, unverified protocols.
authoritative_documents:
  - docs/architecture/sync-and-media-architecture.md
  - docs/architecture/persistence-architecture.md
  - docs/testing/hardware-evidence-strategy.md
  - docs/adr/ADR-004-local-first-durable-persistence.md
risks:
  - Camera transfer/range/checksum semantics may not support true resume.
verification_requirements:
  - Unit/integration/restart/interrupt tests and hardware evidence for one safe media item.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until media identity, native streaming, and hardware transfer semantics
are known.
