---
id: RICOH-ALPHA-UX-001
title: Deliver accessible Alpha Connect Sync and My GR journeys
milestone: IMPLEMENT
status: BLOCKED
priority: P0
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-CONNECT-001
  - RICOH-SYNC-001
  - RICOH-TRANSFER-001
objective: Compose the reliable Alpha vertical slice into an understated, accessible, photographer-focused mobile experience.
acceptance_criteria:
  - First/returning connection, recent media, new count, Import New, partial failure, and My GR journeys are complete for declared support.
  - All loading, empty, offline, asleep, permission, unsupported, partial, and recovery states are explicit and accessible.
  - UI contains no protocol endpoint/model conditionals and does not overstate capability.
in_scope:
  - Navigation, design-system primitives required by screens, Connect/Sync/My GR UI, accessibility tests.
out_of_scope:
  - Looks, Setups, advanced Shoot, account/cloud/social, bespoke component library.
authoritative_documents:
  - docs/product/prd.md
  - docs/product/user-journeys.md
  - docs/product/release-scope.md
  - docs/testing/test-strategy.md
risks:
  - UX may hide uncertainty or overload users with technical recovery detail.
verification_requirements:
  - Component/UI/E2E tests, screen-reader/focus/dynamic-text review, dogfood evidence.
hardware_validation_requirement: REQUIRED_LATER
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

Blocked until the underlying Alpha contracts and transfer behavior are verified.
