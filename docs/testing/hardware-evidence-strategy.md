# Hardware evidence and dogfooding strategy

**Status:** Planning only; no hardware result exists

## Evidence unit

Every hardware result is one exact combination of:

- application commit SHA and installed build/version;
- camera model/variant and exact firmware;
- phone/device model and platform;
- exact Android API/OS or iOS version;
- date, test ID, preconditions, initial state, step-level expected/actual;
- sanitized logs/timing buckets and follow-up;
- capability status and evidence quality separately.

No result may use `latest`, a screenshot alone, a model family in place of a
variant, or a mock result as a substitute. A failed run can be strong evidence
of a failure condition; it is not support evidence.

## Validation sequence

1. Standard GR III or GR IIIx on Android, baseline path.
2. Standard GR III or GR IIIx on iOS, baseline path.
3. Sleep, Wi-Fi loss, backgrounding, process termination, permission denial,
   and one safe retry/resume case on a baseline combination.
4. Repeat separately for GR III HDF, GR IIIx HDF, GR IV, and any GR IV HDF
   device available; do not inherit support.
5. Repeat across representative OS/API levels, especially Android network and
   local-permission changes.
6. Dogfood ordinary trips: shoot → return later → connect → Import New → lock/
   unlock → disconnect/reconnect → repeat next day.

The detailed operator procedure is authoritative in
`docs/testing/physical-camera-feasibility-spike.md`.

## Sanitization boundary

Do not share photographs, thumbnails, RAW/JPEG/video, EXIF/GPS, filenames,
paths, SSIDs, IPs, BLE/MAC addresses, serials, credentials, raw HTTP/GATT
payloads, or account identifiers. Capture schema shape, counts, timing buckets,
status classes, error categories, and redacted diagnostic references only.

## Capability update rules

- Official/source/community evidence may establish `PARTIAL` or `UNKNOWN`
  planning status.
- `HARDWARE-VERIFIED` requires an explicit operator result for the exact
  combination, even when the result is a failure observation.
- A manual Wi-Fi path is not proof of automatic BLE handoff.
- A foreground transfer is not proof of background transfer.
- One model/firmware result never propagates to another row without evidence.

## Reproducible bug format

```text
BUG ID:
APP COMMIT / BUILD:
CAMERA MODEL / FIRMWARE:
PHONE / OS (API):
PRECONDITIONS:
STEPS:
EXPECTED:
ACTUAL:
LOGS / SANITIZED EVIDENCE:
REPRODUCIBILITY:
RELATED CAPABILITY:
FAILURE CATEGORY:
REGRESSION TEST / FOLLOW-UP:
```

Bug records must preserve failures and add a regression test or a documented
reason a regression test cannot be deterministic.

## Human gates

The product owner/hardware operator must approve physical camera operations,
permission changes on personal devices, any credential entry, firmware or
camera-setting changes, and sharing of evidence. The agent may define precise
procedures but may not claim to have run them.
