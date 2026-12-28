# Test and verification strategy

**Status:** Proposed planning strategy; implementation commands are TBD until
the React Native foundation is approved

## Quality model

Testing must prove both product behavior and evidence honesty. A mock camera
can verify domain behavior; it cannot verify Ricoh support. A platform test can
verify an OS API path; it cannot verify a camera protocol. Hardware evidence is
required for every claim that depends on a real model, firmware, phone, or OS.

## Test layers

### Unit tests

Pure deterministic tests cover:

- capability resolution and evidence precedence;
- connection-state transitions, timeouts, retry/backoff, cancellation;
- normalized error categories and user actions;
- media identity, collision/card replacement, and RAW/JPEG grouping confidence;
- sync diff and new-item count uncertainty;
- transfer state transitions, duplicate prevention, partial-file promotion;
- Look/Setup field mapping and partial support;
- permission-state and redaction policy.

### Integration tests

Use the `CameraAdapter` contract with a mock transport/fixture layer for:

- connection coordinator + mock BLE/Wi-Fi/API;
- route loss, camera sleep, API timeout, malformed response, slow camera;
- persistence repositories, transactions, migrations, and restart recovery;
- sync pagination/reconciliation and durable transfer queue;
- large-library indexes at 50, 500, 5,000, and 20,000 items.

Fixtures are anonymized and safe, stored under a future
`tests/fixtures/ricoh/<model>/<firmware>/` path only after the real response
model is grounded. No fixture contains credentials, private photographs, GPS,
or unnecessary serials.

### Component/UI tests

Exercise user-visible states:

- first launch/no camera/discovered/connecting/connected/recovering/action
  required/error;
- permission denied and settings recovery;
- camera asleep, Wi-Fi unavailable, offline, unsupported, partial capability;
- gallery loading/empty/large library/uncertain count;
- transfer active, partial failure, retry, cancelled, and restart state;
- accessible labels, focus order, dynamic text, reduced motion, progress and
  non-color-only errors.

### End-to-end tests

Use deterministic mock/OS-test environments for the principal journeys. E2E
tests must not be described as hardware verification. Add real-device E2E only
when a device matrix, sanitized logs, and human operator are available.

### Hardware tests

Follow `docs/testing/physical-camera-feasibility-spike.md` and
`docs/testing/hardware-evidence-strategy.md`. Tie every result to exact model,
firmware, phone, OS/API, app commit/build, and a sanitized step-level record.

## Required invariants

- No `READY` without fresh local reachability.
- No `COMPLETED` transfer without integrity/atomic-promotion evidence.
- No `SUPPORTED` capability from mock-only or Bluetooth-only evidence.
- No partial failure rolls back unrelated completed queue items.
- No restart loses a durable queue item or silently duplicates a local asset.
- No diagnostics include prohibited data.

## Performance and resilience plan

Measure before setting final thresholds:

- launch → ready;
- ready → first recent media;
- connection/reconnection success;
- transfer throughput and recovery;
- gallery first render and scroll responsiveness for 50/500/5,000/20,000;
- memory/storage impact of thumbnails and partial files;
- crash-free sessions and categorized failures.

Run interruption scenarios: camera sleep/power-off, BLE loss, Wi-Fi loss,
phone lock, app background, incoming interruption, process termination, OS
network change, permission revocation, low battery/storage, and relaunch.

## Security/privacy/accessibility gates

- Secret and identifier scans in CI.
- Dependency audit and licence review before adding native packages.
- Redaction tests for diagnostics and telemetry-off tests.
- Permission matrix tests across supported API/OS levels.
- Screen-reader, keyboard/focus-equivalent, dynamic text, contrast, touch
  target, reduced-motion, and error-announcement review before Beta.

## CI plan

After foundation approval, CI should run formatting, lint, TypeScript, unit,
integration, UI/component, migration, dependency/security/secret scans, and an
Android build. iOS build/test jobs begin when approved macOS/Xcode
infrastructure exists. CI status is evidence; store publication remains human
gated.

Exact commands and coverage/performance thresholds are intentionally TBD until
the versioned React Native foundation and quality constraints are approved.
