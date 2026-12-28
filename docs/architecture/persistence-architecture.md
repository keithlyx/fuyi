# Local persistence architecture

**Status:** Proposed; package selection deferred until the foundation task

## Principles

- Local-first operation with no account requirement.
- Versioned schema and explicit migrations from the first implementation.
- Repository interfaces hide the chosen React Native SQLite implementation.
- Durable state is authoritative for work recovery; in-memory state is a cache.
- Retain the minimum camera identifiers needed for reconnect and media
  reconciliation; avoid serials, MACs, credentials, and raw network names.

## Proposed entities

| Entity                        | Purpose                                                                                  | Sensitive-data rule                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `KnownCamera`                 | App-generated local identity, model/firmware observations, display name, last-seen state | No serial/MAC unless a future reviewed feature proves necessity              |
| `CapabilityObservation`       | Capability status/evidence/source/firmware/platform/OS/build and observed time           | Redact transport identifiers and raw payloads                                |
| `RemoteMediaItem`             | Remote reference, safe metadata, identity fingerprint/confidence, observed time          | Filenames/paths are local-only and excluded from telemetry                   |
| `PhotoGroup` / `MediaVariant` | Conservative RAW/JPEG/other grouping and variant state                                   | No image bytes in DB diagnostics                                             |
| `LocalAsset`                  | App-private or library destination, expected/actual length, integrity, import time       | Store URI/opaque mapping, not content in database                            |
| `SyncSession`                 | Cursor/page progress, result category, start/end, cancellation/failure                   | Counts/timings only in diagnostics                                           |
| `TransferJob`                 | Durable queue state, retry count, progress, partial path, operation IDs                  | No credentials or raw URLs                                                   |
| `Look` / `LookVersion`        | Future model-aware image-control configuration                                           | Preserve unsupported fields as explicit partial/unknown, not invented values |
| `Setup` / `SetupVersion`      | Future broader configuration and manual steps                                            | Store support status per field                                               |
| `Preference`                  | User choices, diagnostics/telemetry opt-in, UI settings                                  | No account required; avoid precise location by default                       |
| `MigrationLedger`             | Applied schema versions and recovery metadata                                            | No sensitive payloads                                                        |

Exact columns and indexes are a future task after media identity research.

## Index and query requirements

- Index remote identity scope and confidence.
- Index recent capture time for first-page rendering.
- Index queue state and next-attempt time.
- Index group/variant relation.
- Keep raw remote response blobs out of the primary schema; store only
  sanitized fixture references in test-only fixtures.
- Use pagination and bounded queries for large cards.

## Migration policy

- Every schema change increments a migration version.
- Migrations are deterministic, transactional where platform support permits,
  and tested from the oldest supported schema to the current schema.
- A failed migration leaves a recoverable state and does not mark data as
  migrated.
- Destructive column/table removal requires explicit expand/contract analysis
  and human approval.
- Unknown capability/media fields are preserved or versioned; migrations must
  not coerce them to false support.

## Database abstraction

The domain consumes repositories such as `CameraRepository`,
`CapabilityRepository`, `MediaIndexRepository`, `TransferQueueRepository`, and
`PreferencesRepository`. The application must be testable against an in-memory
or deterministic test repository, while SQLite integration tests verify
transactions and migrations.

No SQLite library is selected by this proposal. The dependency task must assess
maintenance, licence, React Native/New Architecture compatibility, native
footprint, migration API, performance, and removal cost under
`docs/policies/dependency-governance.md`.
