# Primary user journeys

**Status:** Proposed; acceptance scenarios for PRD review

These journeys define user-observable outcomes. Transport steps remain hidden
unless the user opens diagnostics.

## Journey 1: first camera connection

**Goal:** Reach an honest, useful connected state without networking expertise.

1. Install and open the app.
2. App explains why Bluetooth/nearby-device access is needed before requesting
   it.
3. User chooses Add camera.
4. App discovers and identifies a candidate without exposing unnecessary
   addresses/serials.
5. User completes the normal pairing/camera action.
6. App attempts the supported wake/Wi-Fi path once.
7. If the OS or camera requires action, app gives a specific manual instruction
   and lets the user retry once.
8. App proves local reachability, reads safe status, and shows My GR basics.
9. App records the camera locally without an account.

**Acceptance:** A successful state requires fresh reachability and status, not
Bluetooth visibility or Wi-Fi association alone. Permission denial, camera
sleep, no internet, and unsupported model/firmware produce actionable states.

## Journey 2: returning connection

1. User opens the app.
2. App finds the known camera where platform rules allow.
3. App reconnects or shows a concise recovery/action state.
4. App performs a fresh probe before showing Connected/current battery/storage.
5. App proceeds to recent media or explains the next action.

**Acceptance:** A stale previous session cannot render as current. The user can
open diagnostics and see a sanitized reason without seeing protocol details by
default.

## Journey 3: import new photographs

1. Camera is connected and reachable.
2. App fetches a recent bounded page/cursor.
3. App reconciles remote references with the persistent local index.
4. App displays `N new photos`, or `Checking for new photos` when the result is
   incomplete/uncertain.
5. User taps Import New.
6. App creates durable queue jobs with per-item progress.
7. Completed items become local assets atomically; one failure does not undo
   others.
8. App reports completed, retrying, failed, and cancelled items separately.

**Acceptance:** Reopening the app does not redownload completed identities. A
partial file is never presented as a complete photograph. If identity or
pagination is uncertain, the UI says so rather than claiming zero new items.

## Journey 4: recover interrupted transfer

1. A transfer is active.
2. Camera sleeps, Wi-Fi drops, app backgrounds, or process terminates.
3. App returns with queued/paused/retrying/failed state based on persisted
   evidence.
4. App reconnects or tells the user the camera action required.
5. User resumes once; the app uses a safe resume or restart strategy supported
   by the protocol.
6. App verifies integrity/atomic completion and preserves prior successes.

**Acceptance:** No false completion, duplicate, or silent corruption. If true
resume is not supported, the app clearly says it will retry from the start.

## Journey 5: remote shoot (Beta candidate)

1. User opens Shoot from a connected camera.
2. App shows only capabilities supported for the exact model/firmware/platform.
3. User presses remote shutter.
4. App reports the actual camera result and returns to a recoverable state after
   sleep/disconnect.

**Acceptance:** Remote shutter is separately hardware-verified. Live view and
control writes are not implied by shutter support.

## Journey 6: save and reuse a Look (1.0 candidate)

1. User views supported current Image Control information.
2. User saves a named Look and version.
3. App shows fields that are readable, writable, unknown, or manual-only.
4. User edits/duplicates/exports only supported fields.

**Acceptance:** No parameter, range, or write operation is invented. A Look
remains useful when the camera can only provide a partial mapping.

## Journey 7: apply a Setup (1.x candidate)

1. User chooses a Setup.
2. App resolves compatibility against the connected camera.
3. App lists automatically supported fields and required manual changes.
4. User applies supported fields and acknowledges the remainder.

**Acceptance:** Partial support is explicit and does not block supported
operations. Unsupported fields cannot be silently represented as applied.

## Journey 8: permission denial and privacy

1. User denies a permission at the point of use.
2. App explains what is unavailable and offers retry/settings guidance.
3. Features not needing that permission remain usable.
4. Diagnostics remain local and sanitized.

**Acceptance:** First launch does not request unrelated permissions. No account,
cloud upload, ad SDK, photograph telemetry, precise GPS, or unnecessary unique
identifier is required for core flows.

## Journey 9: large library

1. Camera has 50, 500, 5,000, or 20,000 remote items.
2. App displays recent bounded content first.
3. User scrolls; additional pages and thumbnails load lazily/cancellably.
4. A page failure offers retry without discarding already visible content.

**Acceptance:** First content is not blocked by full-card thumbnail enumeration
unless the camera protocol demonstrably forces it; any such constraint is
documented and measured.
