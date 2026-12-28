# Sync, media identity, and transfer architecture

**Status:** Proposed; remote media identity and transfer semantics await the
physical feasibility spike

## Sync behavior

The product is a synchronisation client, not only a remote file browser:

```text
connect and probe
  -> fetch recent bounded page/cursor
  -> reconcile with local remote-media index
  -> classify new / known / changed / uncertain
  -> show a trustworthy new-item count
  -> user selects Import New
  -> durable transfer queue
  -> atomic local asset completion and index update
```

The first useful content must not wait for full-card enumeration. Fetch the
most recent bounded page first, render safe metadata immediately, then lazily
load additional pages and thumbnails near the viewport. If the camera forces a
full scan, document that constraint and use progress/caching rather than
blocking the initial screen.

## Media identity

Filename alone is not a durable identity. The normalized remote reference
should prefer, in order:

1. camera-provided stable remote media ID, if it is observed stable across
   reconnects and documented by hardware evidence;
2. camera-local path/reference plus camera record, remote size, format, and
   capture time, with a collision check;
3. a conservative fallback fingerprint with an explicit `LOW` identity
   confidence and a user-visible duplicate/uncertain state.

The local scope includes an opaque app-generated known-camera ID. It must not
be a serial number, MAC, or other unnecessary stable hardware identifier.

Card replacement, filename rollover, camera reset, duplicate names, firmware
changes, and RAW/JPEG variants are treated as identity-risk events. The index
must preserve observations and allow re-reconciliation rather than silently
marking a new item as already imported.

## Logical photo grouping

Group JPEG and DNG only when matching evidence is sufficiently strong, such as
camera-provided relationship, stable capture token, or a conservative matching
tuple validated on the exact model/firmware. A group has:

- `PhotoGroup` logical identity and confidence;
- one or more `MediaVariant` records (JPEG, DNG, video, other);
- per-variant transfer/import state;
- a reason when variants remain ungrouped.

False grouping is worse than showing two items. The gallery may collapse a
group only at `HIGH` confidence; otherwise it shows an explicit variant marker.

## Media performance

The gallery contract requires test data for 50, 500, 5,000, and 20,000 remote
items. It must:

- fetch recent page first;
- render a bounded first result without full-card thumbnails;
- paginate/lazy-load metadata;
- cache only useful metadata and thumbnails with eviction;
- prefetch near the viewport, never every thumbnail by default;
- remain usable if the camera is slow or a page fails.

Mock fixtures may simulate large libraries only after the real response model is
grounded; fixtures are not protocol evidence.

## Durable transfer queue

Queue item states:

`QUEUED`, `ACTIVE`, `COMPLETED`, `FAILED`, `RETRYING`, `CANCELLED`.

Required invariants:

- one failed item does not roll back completed items in the same batch;
- a queue item has a stable local operation ID and remote identity reference;
- retry policy is bounded and classifies retryable versus user-action errors;
- camera disconnect, sleep, network loss, app background, process kill, and
  relaunch reconcile queue state from persistence;
- duplicate prevention checks the local mapping before creating a new asset;
- transfer progress is advisory until integrity and atomic promotion complete.

## Partial files and integrity

1. Create an app-private `.part` file with restrictive local access.
2. Persist expected length/content metadata when available.
3. Stream bytes and persist progress checkpoints without exposing content to
   diagnostics.
4. Validate expected length and checksum when the camera/API provides one.
5. Atomically promote the file to a completed asset only after validation.
6. Commit the local mapping and queue completion in a durable transaction.
7. On restart, reconcile orphaned `.part` files; resume only if the protocol
   and platform prove range/restart safety, otherwise discard/restart safely.

No partial file may appear in the gallery as a completed photograph.

## Persistence boundary

The transfer engine depends on repository interfaces, not a specific SQLite
package. Transactions cover queue state, progress checkpoint, asset promotion,
and remote index mapping. Migrations are versioned, forward-tested on a copy,
and never silently discard an unresolved remote item.

See `docs/architecture/persistence-architecture.md` for entities and
migration requirements.

## Acceptance evidence

- Unit tests prove media identity collision and card-replacement behavior.
- Integration tests prove page reconciliation, grouping confidence, queue
  transitions, retry isolation, and atomic completion.
- Restart tests prove no false completion and no duplicate re-import.
- Hardware runs provide exact model/firmware/media evidence and distinguish
  camera/API semantics from app behavior.
