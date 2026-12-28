---
id: RICOH-PERSIST-001
title: Add local schema migrations and media identity
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-CONTRACTS-001
  - RICOH-FOUNDATION-001
objective: Implement versioned local persistence, repositories, migrations, known-camera records, remote media index, and conservative identity confidence.
acceptance_criteria:
  - Schema/migrations are deterministic, tested from the oldest supported version, and do not silently discard unknown data.
  - Remote identity handles card replacement, filename rollover, duplicate names, and unresolved stable IDs.
  - Queue and media mappings survive restart and transactions prevent false completion.
in_scope:
  - Chosen SQLite-compatible persistence boundary, entities/indexes, migration tests, identity tests.
out_of_scope:
  - Real camera transport, full queue worker, Looks/Setups schema finalization.
authoritative_documents:
  - docs/architecture/persistence-architecture.md
  - docs/architecture/sync-and-media-architecture.md
  - docs/adr/ADR-004-local-first-durable-persistence.md
  - docs/adr/ADR-005-conservative-media-identity.md
risks:
  - Premature schema may encode unverified remote identity or grouping semantics.
verification_requirements:
  - Migration, transaction, restart, collision, and repository integration tests; dependency review.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until hardware response/identity evidence is sufficient for the first
schema slice.
