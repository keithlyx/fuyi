---
id: RICOH-SYNC-001
title: Implement recent media browsing and new-item diff
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-PERSIST-001
  - RICOH-ANDROID-001
  - RICOH-IOS-001
objective: Fetch bounded recent media, reconcile it with local history, and expose honest new/known/uncertain results without full-card blocking work.
acceptance_criteria:
  - Recent bounded page renders before full enumeration and supports lazy pagination/thumbnail work.
  - New-item count distinguishes complete, partial, and uncertain remote observations.
  - Large-library scenarios cover 50, 500, 5,000, and 20,000 items without unbounded thumbnail fetching.
  - Model/firmware capability gates prevent unsupported media operations.
in_scope:
  - Media catalog use case, sync diff, recent gallery data, large-library fixtures/tests.
out_of_scope:
  - Durable byte transfer worker, RAW/JPEG grouping until evidence, photo editor.
authoritative_documents:
  - docs/architecture/sync-and-media-architecture.md
  - docs/research/capability-matrix.md
  - docs/product/user-journeys.md
  - docs/testing/test-strategy.md
risks:
  - Camera listing may be unpaged or identity unstable.
verification_requirements:
  - Unit/integration/UI/performance tests and bounded hardware media-page evidence.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until persistence and one real bounded media page are validated.
