# ADR-004: Use versioned local persistence and a durable transfer queue

## Status

Proposed — requires implementation/dependency review

## Context

Core use must work without an account, photographs stay on-device by default,
and transfers must survive camera sleep, Wi-Fi loss, backgrounding, process
termination, and partial failures. In-memory state or an unversioned file
cache cannot provide these guarantees.

## Decision

Use a local relational persistence layer behind repository interfaces, with
versioned migrations from the first implementation. Persist known cameras,
capability observations, remote media index, local mappings, sync sessions,
transfer jobs/progress, future Looks/Setups, and preferences. Queue state is
durable and itemized; completion is atomic after file integrity checks.

Defer the SQLite library choice until a dependency assessment covers current
React Native/New Architecture compatibility, migration behavior, maintenance,
licence, security, and removal cost.

## Alternatives considered

- **In-memory store plus file names:** loses sync history and recovery state.
- **Remote account/database:** violates local-first/no-account core boundary.
- **Unversioned JSON files:** weak transactions, migration, indexing, and large
  library behavior.

## Consequences

- Migration and transaction tests are mandatory.
- Local storage and identifiers need privacy review and deletion behavior.
- Queue recovery is more work than a one-shot download but is central product
  value.
- A repository abstraction adds a seam but prevents a database package from
  leaking through domain code.

## Evidence

- `docs/architecture/persistence-architecture.md`
- `docs/architecture/sync-and-media-architecture.md`
- `docs/policies/dependency-governance.md`
