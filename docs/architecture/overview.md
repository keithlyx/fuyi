# Ricoh GR Companion architecture overview

**Status:** Proposed planning architecture; human approval required
**Scope:** Alpha foundation and the seams needed for later Beta/1.0 features

## Goals

- Keep UI independent from Ricoh protocol details and native transport choices.
- Make connection, sync, and transfer recoverable across sleep, network loss,
  backgrounding, and process termination.
- Represent model/firmware/platform variation as capability data rather than
  scattered model-name checks.
- Keep core use local-first and account-free.
- Allow a narrow Android and iOS native implementation where OS behavior is
  materially more reliable than a JavaScript abstraction.
- Make protocol assumptions replaceable until the feasibility spike supplies
  hardware evidence.

## Boundary diagram

```text
React Native presentation
  screens, navigation, accessible state views
          |
          v
Application/domain orchestration
  connection coordinator | sync coordinator | transfer queue | diagnostics
          |
          v
Stable camera contracts
  CameraAdapter | CapabilityResolver | MediaCatalog | CameraSession
          |
          v
Ricoh protocol profiles/adapters
  model + firmware rules; response parsing; no UI dependencies
          |
          v
Native platform ports
  BLE | Wi-Fi association/routing | bound local HTTP | background transfer
  photo-library access | permission state
          |
          v
Android/iOS OS APIs and physical Ricoh camera
```

The direction is downward for commands and upward for typed observations.
React components do not call endpoints, open sockets, inspect GATT values, or
branch on camera model strings.

## Subsystem responsibilities

| Subsystem                | Owns                                                                             | Must not own                                                    |
| ------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Presentation             | Navigation, accessible rendering, user actions, simplified states                | Protocol calls, retries, persistence transactions, model rules  |
| Application services     | Use-case orchestration, retries, user-facing operation state, diagnostics events | Platform-specific permission APIs or endpoint paths             |
| Camera contracts         | Typed operations and normalized errors/capabilities                              | A specific BLE library, database, or UI state store             |
| Capability resolver      | Model/firmware/platform/OS evidence and status                                   | Guessing support from Bluetooth presence or model name          |
| Ricoh adapter            | Protocol encoding/decoding and model profile selection                           | UI, persistence, broad retry policy, secrets in logs            |
| Native ports             | BLE, Wi-Fi association, route-bound sockets, OS lifecycle, photos                | Product decisions, capability claims, screen state              |
| Persistence repositories | Versioned local records, transactions, migrations                                | Raw OS handles, network calls, UI rendering                     |
| Transfer engine          | Durable queue, partial-file integrity, idempotent completion                     | Camera model conditionals outside adapter/capability interfaces |
| Diagnostics              | Sanitized local events and exportable bundle                                     | Photographs, credentials, GPS, unnecessary identifiers          |

## Stable contract shape (conceptual)

The exact TypeScript interfaces belong to a future contract task. The following
operations define the intended boundary without fixing endpoint names:

- `discover(request): AsyncIterable<CameraCandidate>`
- `connect(cameraId): Promise<SessionObservation>`
- `requestWake(session): Promise<WakeObservation>`
- `requestLocalNetwork(session): Promise<NetworkObservation>`
- `probe(session): Promise<ReachabilityObservation>`
- `readStatus(session): Promise<CameraStatus>`
- `listMedia(session, page): Promise<MediaPage>`
- `readMediaInfo(session, remoteRef): Promise<MediaInfo>`
- `openMedia(session, remoteRef, range?): Promise<ReadableTransfer>`
- later, only when capability evidence permits: `shoot`, `liveView`, and
  model-specific setting operations.

Every operation returns normalized errors with a category, retryability,
transport phase, and redaction-safe diagnostic fields. Raw GATT/HTTP payloads
remain inside the adapter boundary and are never passed to the UI or telemetry.

## State ownership

Use separate stores/repositories for:

1. **Camera connection state** — current session and recovery phase.
2. **Camera domain snapshot** — model, firmware, battery, storage, and
   capability observations.
3. **Sync/transfer state** — media index, sync sessions, queue items, progress,
   retry history.
4. **Persistent domain state** — known cameras, local mappings, Looks/Setups,
   preferences, and migrations.
5. **UI/navigation state** — selected tab, transient dialogs, focus, and local
   screen state.

No single global store may become the owner of transport, persistence, and UI
state at once. A future state-management choice must preserve these boundaries.

## Vertical validation order

1. Contract types + capability resolver + mock camera + visible connection state.
2. One real standard-GR BLE/local-network transport path on Android and iOS.
3. Basic status + bounded media page + minimal gallery.
4. One safe transfer + versioned persistence + atomic completion.
5. New-item diff + durable queue/retry/restart recovery.
6. Alpha UX and diagnostics; later add remote shutter, Looks, and Setups only
   after capability evidence.

The mock is a failure-scenario harness, not proof of Ricoh compatibility.

## Quality boundaries

- No implementation begins until the planning package is human-approved.
- No dependency is selected without the dependency-governance record.
- No hardware claim is made from a mock or public code sample.
- No background transfer promise is made until platform and hardware results
  establish what is repeatable.
- No protocol source is copied without licence compatibility and human review
  where legal uncertainty remains.

See `docs/adr/` for consequential decisions, the connection and sync
documents for detailed subsystem behavior, and the capability matrix for
current evidence.
