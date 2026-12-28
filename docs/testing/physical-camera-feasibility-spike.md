# Physical-camera feasibility spike

**Task:** `RICOH-HW-001`  
**Document status:** Procedure definition only. No camera, phone, or application
build has been operated for this task. This document assigns no capability result
and marks no capability `HARDWARE-VERIFIED`.

This spike is the smallest human-operated path intended to challenge the
architecture's riskiest assumptions:

```text
discover and pair → wake or manual Wi-Fi fallback → local reachability
→ basic status → bounded media listing → one controlled media operation
```

Run the standard GR III or GR IIIx path first. Repeat it as separate runs for
Android and iOS, and keep each camera model, firmware version, phone, operating
system, application commit, and application build in its own result record. Do
not infer support for another model, firmware, phone, or operating system from a
passing run.

## Evidence boundary

The research inputs for this procedure establish only planning hypotheses:

- Official Ricoh application material describes BLE pairing, Wi-Fi image import,
  remote functions, and model/firmware gates, but does not publish a complete
  local BLE/HTTP protocol.
- Public GR III/GR IIIx community observations mention a local camera address,
  ping/status/photo resources, and candidate BLE services. Those observations
  are `COMMUNITY-DOCUMENTED`, not project hardware evidence, and are not an API
  contract for this test.
- Public evidence conflicts on automatic BLE-to-Wi-Fi handoff. Manual camera
  Wi-Fi activation is therefore a required first-class fallback rather than a
  failure of the procedure.
- Android and iOS network, permission, and lifecycle behavior is
  version-sensitive. A configured network is not proof of local HTTP
  reachability; the application must make an actual reachability observation.

The operator must use the application under test and its documented diagnostic
or user-facing operations. Do not type community endpoint paths manually, use a
packet sniffer, use a third-party BLE/GATT tool, bypass authentication, or
reverse-engineer the protocol as part of this spike.

## Shared safety and sanitization rules

These rules apply to every case below and to every returned result:

1. Use a camera and phone designated for testing. Do not use a camera containing
   private photographs unless the controlled media operation is explicitly
   authorized and the item is known to be non-sensitive.
2. Never collect, paste, commit, or return passwords, Wi-Fi credentials,
   Bluetooth pairing codes, tokens, cookies, account details, or other
   credentials. Enter a value locally only when the camera or operating system
   requires it; record only `credential_used: YES` or `NO`.
3. Never include photographs, thumbnails, live-view frames, RAW/JPEG/video
   content, EXIF, GPS, or screen captures showing image content in shared
   evidence. Do not open or share an imported image as part of this test.
4. Never include camera serial numbers, phone serial numbers, BLE addresses or
   UUIDs, MAC addresses, SSIDs or network names, precise private IP addresses,
   folder names, original filenames, URL query strings, request headers, raw
   HTTP bodies, or full BLE payloads. If a diagnostic output contains one of
   these, redact it before saving or sharing.
5. Exact camera **model**, exact camera **firmware**, phone/device model, OS
   version/API level, application commit SHA, application version/build, date,
   step outcomes, status-code class, timing bucket, permission outcome, and
   sanitized diagnostic references are required and are not to be replaced with
   `latest`, `unknown`, or a screenshot alone.
6. Capture only schema shape and outcome needed for architecture decisions. For
   example, record `status_fields: [model, firmware, power_state]`, not the raw
   response. Use count and size buckets rather than names or full byte values
   where possible.
7. Do not reset the camera, delete camera media, change firmware, change a
   user's account, or alter unrelated phone settings. Restore any temporary
   permission, VPN, cellular, or network-selection change at the end.
8. If a required identity value, app build identity, expected result, or
   sanitized evidence is missing, stop and return `NOT_RUN` or `PARTIAL`; do not
   fill the gap from memory.

## Capability status versus evidence quality

Every future result must report these as separate fields. Neither a model name
nor Bluetooth visibility alone establishes a capability.

### Capability status

| Value         | Meaning for a future result                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `SUPPORTED`   | The named operation completed as expected for the exact model, firmware, phone, OS, app commit, and build in the record.           |
| `PARTIAL`     | A bounded part of the operation worked, or it worked only through a documented fallback or with a known limitation.                |
| `UNSUPPORTED` | The exact operation is explicitly rejected or documented as unavailable for this exact combination. A timeout alone is not enough. |
| `UNKNOWN`     | The operation was not run, evidence is insufficient, or the result is confounded by environment or lifecycle conditions.           |

### Evidence quality

Use the repository vocabulary independently of capability status:

`OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`,
`HARDWARE-VERIFIED`, `INFERRED`, `UNKNOWN`.

This document itself contributes no hardware evidence. `HARDWARE-VERIFIED` may
be selected in a later `/hardware-result` record only when the operator returns
the required identity fields and explicit step-level evidence for the exact
combination tested. A successful-looking application label without actual
step-level evidence does not qualify. A failed run may still have
`HARDWARE-VERIFIED` evidence of a failure, but it must not be represented as a
supported capability.

If automatic handoff fails but the documented manual Wi-Fi path reaches the
camera, report the local Wi-Fi/HTTP capability separately from automatic
handoff. Do not convert a manual fallback into proof that automatic handoff is
supported.

## Execution order and stop rules

1. Execute one standard-camera baseline on Android and one on iOS when both
   platforms are available. The two runs have different result records.
2. Execute lifecycle and permission follow-ups against a baseline combination
   that has an explicit result. A failed baseline may still be used for a
   targeted failure case, but the operator must say so.
3. Run the model/firmware expansion separately for each HDF variant and GR IV
   device. Never combine models in one result.
4. Stop after one bounded retry for a step. Do not turn an intermittent or
   privacy-risky situation into an unbounded recovery loop.
5. If the camera lacks a non-sensitive media item for the selected controlled
   operation, do not create or transfer a private item merely to obtain a pass.
   Return `PARTIAL` with media operation `NOT_RUN` and leave transfer capability
   `UNKNOWN`.

---

## Procedure 1: standard GR III/GR IIIx baseline

Run this procedure once per platform. Choose exactly one test ID per run:

- `RICOH-HW-001-BASE-ANDROID`
- `RICOH-HW-001-BASE-IOS`

### TEST ID

`RICOH-HW-001-BASE-ANDROID` or `RICOH-HW-001-BASE-IOS`.

### PURPOSE

Validate the smallest end-to-end path from camera discovery and pairing to a
bounded local media operation, while distinguishing BLE success, Wi-Fi
handoff/fallback, local HTTP reachability, status parsing, media listing, and
media transfer. Establish the minimum observations needed to update the
capability matrix, safe fixtures, architecture boundaries, and risk register.

### RELEVANT TASK

`RICOH-HW-001`; dependencies are the planning findings from
`RICOH-RESEARCH-002` and `RICOH-RESEARCH-003`.

### APP COMMIT / BUILD

Before starting, record the immutable application commit SHA and the exact
application version/build installed on the phone. The build must expose the
user-facing or approved diagnostic operations needed for discovery, local
reachability, status, bounded listing, and the selected controlled media
operation. If either the commit SHA or build identity is unavailable, do not
execute this case; return `NOT_RUN`.

### HARDWARE

One standard Ricoh **GR III or GR IIIx**, identified exactly in the result. Use
one camera per run; do not combine GR III and GR IIIx evidence. The camera must
be physically accessible, have sufficient battery for a short run, and be in a
normal supported configuration. No firmware update or reset is permitted.

### FIRMWARE

Record the exact firmware string shown by the camera or by the application's
basic-status result. Do not write `latest`, omit a patch level, or infer the
firmware from the model. If the exact value cannot be obtained without
collecting prohibited data or changing firmware, return `NOT_RUN`.

### PHONE / DEVICE

Record the exact phone/device model and whether the run is Android or iOS. Use
the same phone for the whole run. Record no device serial, IMEI, MAC, Apple
identifier, Google identifier, or account identifier.

### OS VERSION

Record the exact OS version and, for Android, the API level where available.
For iOS, record the exact iOS version. A major-version label alone is
insufficient. The result must state whether the platform was Android or iOS.

### PRECONDITIONS

- The operator has permission to use the camera and phone for testing.
- The exact app commit/build, camera model, firmware, phone model, and OS can be
  recorded before the run.
- The camera is not actively connected to another phone or computer.
- A test-designated camera/phone pair is available. For an initial pairing run,
  the app under test has no existing camera pairing on this phone. Do not
  remove an unrelated user's pairing; use a test device or run a reconnect case
  instead.
- The camera's Bluetooth communication and Wi-Fi controls are enabled according
  to the model's normal user manual. Do not change undocumented service modes.
- There is a known, non-sensitive media item only if the selected controlled
  operation is `SINGLE_ITEM_TRANSFER`. Otherwise the metadata-only operation is
  the safe default.
- The phone is not using a VPN, proxy, or automatic network switch that would
  make the route ambiguous, unless the test specifically records that condition.
  Temporarily disabling one is allowed only for the test phone and must be
  restored afterward.
- No account sign-in, cloud upload, photo-library export, or location feature is
  required for this local feasibility run.
- The operator has a blank sanitized result form and will record step-level
  actual outcomes, not only a final application banner.

### INITIAL STATE

- The app under test is stopped and has not selected a camera.
- The camera is in the model-supported initial state for the run: powered off,
  sleep/standby, or on but idle. Record which state was used without recording
  unrelated settings. Prefer the state that permits the model's documented
  BLE discovery or wake behavior.
- The camera is not joined to its local Wi-Fi for this run.
- The phone is in its normal network state and is not already bound to a camera
  local network.
- No camera image is displayed in the app, and no raw evidence capture is
  enabled.

### STEPS

Use one bounded run. The Android and iOS branches below are part of this same
procedure; the selected branch must be named in the result.

1. **Register identity before interaction.** Fill the result's app commit/build,
   exact camera model, exact firmware, phone model, OS version/API level, date,
   platform, and initial camera state. Run the sensitive-data checklist.
2. **Launch and permissions.** Start the exact build. For the baseline, grant
   only the Bluetooth/nearby-device, local-network, Wi-Fi, or photo-library
   permissions that the OS and the selected operation actually request. Record
   each permission class as `GRANTED`, `DENIED`, or `NOT_REQUESTED`; do not
   record a screenshot containing a network name or image.
3. **Discover.** Use the app's add/discover action for one bounded scan. Confirm
   the physical camera by an on-device, non-recorded check. Record only the
   number of candidates and whether the intended camera was selected; do not
   record a BLE address, UUID, serial, or displayed network name. If the app
   has no discovery result after one bounded retry following a camera-setting
   check, record the failure and continue only to the manual-Wi-Fi branch if the
   camera's documented manual path permits it.
4. **Pair.** Complete the normal OS/app pairing flow locally. Do not copy or
   retain pairing codes. Record whether the app reached its paired/connected
   state and whether the connection was lost immediately afterward.
5. **Attempt wake and automatic handoff once.** If the build exposes a wake
   action, invoke it once while the camera is in the recorded idle state. If the
   build offers automatic camera Wi-Fi handoff, allow one bounded attempt (no
   more than 60 seconds). Record the abstract outcome as `AUTO_SUCCESS`,
   `AUTO_FAILED`, `NOT_OFFERED`, or `NOT_RUN`. Do not treat an app state label as
   reachability.
6. **Use the manual Wi-Fi fallback when needed.** If automatic handoff is not
   offered or does not lead to reachability, activate the camera's local Wi-Fi
   using the camera's normal documented controls. On Android, select the camera
   network through the OS as required and verify that the application binds its
   local request to that network even when the network has no internet. On iOS,
   use the supported camera/network configuration flow, grant Local Network when
   prompted, and distinguish configuration completion from actual reachability.
   Do not record the SSID, password, MAC, or IP address.
7. **Check local reachability.** Invoke the app's local reachability/ping
   diagnostic once, after the selected automatic or manual route is established.
   Record only the transport (`BLE`, `LOCAL_WIFI_AUTO`, or `LOCAL_WIFI_MANUAL`),
   route-bound outcome, response status class (`2xx`, `4xx`, `5xx`, `TIMEOUT`,
   or `UNKNOWN`), and timing bucket (`<5s`, `5–15s`, `>15s`, or `TIMEOUT`). Do
   not record a raw URL, address, request headers, or response body.
8. **Read basic status once.** Use the app operation for basic camera status.
   Confirm that a response is received and that the build can parse the fields
   it promises, including enough identity to corroborate the exact model and
   firmware. Record redacted field names/types and broad power/storage
   categories only; never record serials, locations, or raw payloads.
9. **List one bounded media page.** Request one page with a maximum of five
   entries or the build's smaller documented bound. Do not request all pages,
   thumbnails, live view, or full media content. Record only the count bucket
   (`0`, `1–5`, `6–20`, or `>20`), whether the response was parseable, whether
   pagination was signalled, and the presence/type of safe metadata fields. Map
   returned items locally to `item-1` through `item-n`; do not retain original
   names, folders, or paths. The `6–20` and `>20` buckets are defensive
   indicators for a build that violates the requested maximum or reports a
   larger server-side count; they are not expected for a compliant bounded
   page.
10. **Perform exactly one controlled media operation.** Select one mode before
    acting and record it:

    - `METADATA_ONLY`: request information for `item-1` without retrieving
      image/video bytes. This is the default when a non-sensitive transfer
      fixture is not authorized.
    - `SINGLE_ITEM_TRANSFER`: only when `item-1` is a designated non-sensitive
      test item and the build supports an isolated import. Transfer that one
      item once to the test destination; do not open, share, upload, or include
      it in evidence. Record only completion, a size bucket, duration bucket,
      and whether the app reported integrity/queue completion.

    Do not execute both modes in one baseline. If no safe item exists, return
    `NOT_RUN` for this step rather than creating or transferring a private
    photograph.

11. **Close normally.** Leave the app through its normal close/background path,
    stop the camera-local session if the app provides a control, and restore any
    temporary phone network or permission change. Do not reset the camera or
    delete camera media.
12. **Sanitize evidence.** Review logs, screenshots, and copied text before
    saving. Remove all prohibited data listed in this document. Retain only the
    structured result and, if necessary, a redacted diagnostic reference.
13. **Assign outcomes.** Complete every step's `actual` field and assign a
    capability status and evidence quality per capability. A missing or
    contradictory observation is `UNKNOWN` or `PARTIAL`, not a pass.

#### Android branch requirements

- Record the Android OS version and API level, phone model, and the permission
  classes actually shown by that OS. Do not assume that a permission label from
  another API level applies.
- If the OS warns that the camera network has no internet, keep the local
  network selected only for this test and record whether the app's request was
  route-bound. Do not infer local HTTP success from Wi-Fi association.
- If the app falls back to cellular or another network, record
  `route_bound: FAIL` or `UNKNOWN`; do not silently accept a request that did
  not reach the camera.

#### iOS branch requirements

- Record the exact iOS version and the Bluetooth and Local Network permission
  outcomes. Grant Photos access only if the selected controlled operation truly
  needs it; metadata-only mode should not require photo export.
- Treat the OS/app's network configuration screen as configuration evidence
  only. Confirm actual local reachability with the app operation after returning
  to the app.
- Do not claim background transfer from a foreground result. Background and
  process-termination behavior is covered by separate cases below.

### EXPECTED RESULT

The expected result is a set of independently observable step outcomes, not a
single optimistic banner:

| Area                       | Expected observation                                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Discovery                  | The intended test camera is found by the app, or the result explicitly records that it was not found.                                                          |
| Pairing                    | The normal OS/app flow completes without retaining pairing codes, or the failure is recorded.                                                                  |
| Wake/handoff               | The app reports the bounded wake/automatic-handoff outcome. Automatic handoff may be unavailable; that must not block a documented manual fallback.            |
| Manual Wi-Fi               | If used, the phone selects the camera-local network and the application confirms a route to that network without relying on internet access.                   |
| Local reachability         | An actual app request returns an observed status class or an explicit timeout/error; configuration alone is insufficient.                                      |
| Basic status               | A parseable status response supplies the build's supported identity/state fields. Exact model and firmware are recorded in the result, not in shared raw logs. |
| Media listing              | One bounded page returns a parseable count and safe metadata shape, including an explicit empty result when there are no items.                                |
| Controlled media operation | Exactly one selected mode returns an explicit actual result. A skipped operation remains `NOT_RUN` and leaves transfer capability `UNKNOWN`.                   |
| State honesty              | The UI/diagnostics do not claim `Connected`, `Complete`, or `Imported` when the corresponding observed request failed or was never made.                       |

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. No hardware evidence exists yet. A
future operator must populate every step's `actual` value in the result schema;
this document must not be changed into a simulated success.

### DATA / LOGS TO CAPTURE

Capture only the following sanitized data:

- test ID, related task, date/time, platform, exact app commit/build, exact
  camera model/firmware, exact phone model, and exact OS version/API level;
- initial camera state and whether the camera was paired with this test phone at
  the start;
- permission class and outcome, without permission screenshots containing
  unrelated data;
- discovery candidate count, pairing outcome, wake outcome, automatic/manual
  handoff outcome, and the reason for choosing manual fallback;
- route type, route-bound outcome, status-code class, and timing bucket for each
  local request;
- redacted status schema keys/types, media count bucket, pagination presence,
  controlled-operation mode, operation outcome, size/duration buckets, and queue
  or integrity outcome if the build exposes them;
- step-level expected and actual result, sanitized log reference, and follow-up
  required;
- a final privacy check stating `prohibited_data_included: NO`.

Do not retain raw packet captures, raw BLE advertisements, raw GATT values, raw
HTTP responses, image/video files, thumbnails, filenames, or network identity
values. If the application cannot produce sanitized diagnostics, a written
operator record may be returned, but evidence quality must remain `UNKNOWN` or
`PARTIAL` until independently reviewable evidence exists.

### PASS CRITERIA

The baseline may be returned as `PASS` only when all of the following are
explicitly evidenced for the exact run:

- the exact app commit/build, camera model/firmware, phone model, and OS version
  are present;
- discovery and normal pairing completed. If discovery or pairing does not
  complete, the baseline is at most `PARTIAL`/`FAIL`; a manual Wi-Fi result may
  still establish a separate local-path observation but cannot make this
  end-to-end baseline `PASS`;
- wake succeeded **or** the manual Wi-Fi fallback was used and produced an
  actual route to the camera; a manual fallback does not pass automatic handoff;
- local reachability, basic status, and one bounded media page each have
  step-level actual results;
- exactly one controlled media operation was completed, or the result is
  explicitly `PARTIAL` with operation `NOT_RUN`;
- the application did not report a stronger state than the observations
  support;
- all shared evidence passes the sanitization checklist.

Use `PARTIAL` when the bounded local path works only through manual fallback,
BLE pairing or wake is unavailable, or the safe media operation was not run.
Use `FAIL` for an executed required step that demonstrably fails. Use `UNKNOWN`
for a capability that was not isolated from environmental or build limitations.
Do not use `UNSUPPORTED` for a transient timeout.

### FAILURE CATEGORIES

Use one or more of these categories in the result; include the step and actual
observation for each:

- `IDENTITY_OR_BUILD_MISSING` — app commit/build, model, firmware, phone, or OS
  cannot be established;
- `PERMISSION_OR_USER_ACTION` — a required permission or documented user action
  was denied, unavailable, or misreported;
- `BLE_DISCOVERY` — discovery did not find the intended camera;
- `BLE_PAIRING` — normal pairing failed or immediately disappeared;
- `WAKE_OR_SLEEP_STATE` — wake behavior failed or was not distinguishable from
  a sleeping/off camera;
- `WIFI_HANDOFF_AUTOMATIC` — automatic handoff was offered but did not produce
  a reachable local path;
- `WIFI_ASSOCIATION_MANUAL` — documented manual camera Wi-Fi selection failed;
- `NETWORK_ROUTE_BINDING` — the app used an unintended network or could not
  prove binding to the camera-local network;
- `LOCAL_HTTP_REACHABILITY` — an actual local request timed out or returned an
  unexpected status class;
- `STATUS_RESPONSE_OR_SCHEMA` — basic status was absent, malformed, or could
  not be parsed by the build;
- `MEDIA_LISTING` — bounded listing failed, exceeded its bound, or exposed
  unsafe/unstable identity assumptions;
- `MEDIA_OPERATION` — the selected metadata or single-item operation failed,
  duplicated, corrupted, or was not safely isolated;
- `LIFECYCLE_STATE` — foreground/background/connection state was stale or
  falsely reported;
- `APP_OBSERVABILITY` — the app did not expose enough outcome information to
  distinguish a transport failure from a camera/API failure;
- `MODEL_OR_FIRMWARE_GATE` — an explicit model/firmware limitation or prompt
  was observed;
- `ENVIRONMENT_OR_INTERFERENCE` — VPN, competing connection, radio
  interference, battery, or other uncontrolled condition;
- `PRIVACY_EVIDENCE_VIOLATION` — prohibited data entered shared evidence;
- `PROCEDURE_OR_OPERATOR_ERROR` — the run did not follow the bounded procedure.

### RESULT FORMAT TO RETURN

Return one sanitized record using the schema in [Operator result schema](#operator-result-schema).
The record must include step-level `actual` values and must not be replaced by
`PASS` alone. Use one record per platform/camera/firmware/app-build
combination.

---

## Procedure 2: camera sleep and recovery

Choose `RICOH-HW-001-SLEEP-ANDROID` or `RICOH-HW-001-SLEEP-IOS`. Run against a
known baseline combination or clearly state that the baseline was not passed.

### TEST ID

`RICOH-HW-001-SLEEP-ANDROID` or `RICOH-HW-001-SLEEP-IOS`.

### PURPOSE

Determine whether camera sleep produces an honest intermediate state and
whether a normal wake/recovery path restores local reachability without stale
status or media claims.

### RELEVANT TASK

`RICOH-HW-001`, follow-up to the standard baseline.

### APP COMMIT / BUILD

Record the exact immutable commit SHA and installed version/build. It must be
the build whose sleep/recovery behavior is being observed; do not reuse a
different build's result.

### HARDWARE

The same exact standard GR III or GR IIIx used for the selected baseline, or a
new camera with its own complete identity record.

### FIRMWARE

Record the exact firmware for this run. Do not infer it from the baseline or
assume it is unchanged.

### PHONE / DEVICE

Record the exact Android or iOS phone model and platform. Do not record device
serials or account identifiers.

### OS VERSION

Record the exact Android API/OS version or iOS version used for this run.

### PRECONDITIONS

- A baseline local path has reached at least local status successfully, or the
  result explicitly says the recovery case is being run to characterize a
  baseline failure.
- The camera can be left idle long enough to enter its normal sleep state.
- No private media is required; use a status/ping request only unless a safe
  media fixture is already authorized.
- The operator can restore normal camera Wi-Fi/BLE state without reset or
  firmware change.

### INITIAL STATE

The app has a recorded connected/local-reachable state, the camera is awake,
and no request is in progress. The app is in the foreground.

### STEPS

1. Record all identity fields and the initial connected/reachable observation.
2. Leave the camera idle until its normal sleep behavior occurs; do not force a
   factory reset or undocumented power state. Record only a time bucket.
3. Issue one local status/reachability request. Do not repeatedly poll.
4. Observe the app state and record whether it shows `Recovering`, `Action
required`, or another explicit sleep-aware state. A stale `Connected` label
   without a successful request is a failure observation.
5. Invoke the documented app wake action once, if available. If not available or
   ineffective, wake/activate the camera using the normal manual control and
   repeat the manual local Wi-Fi path without recording network identifiers.
6. Issue one post-recovery reachability and one status request. Record whether
   state and status recover.
7. Sanitize and return the result; restore the normal idle state.

### EXPECTED RESULT

The app either completes the request while the camera is awake or explicitly
represents sleep and provides a recoverable action. After the documented wake
or manual fallback, a new actual request is required before reporting connected
or current status. A camera that does not support BLE wake is `UNKNOWN` or
`PARTIAL`, not automatically `UNSUPPORTED`.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. The operator must return separate
pre-sleep, sleeping, wake/fallback, and post-recovery actual observations.

### DATA / LOGS TO CAPTURE

Capture exact identity fields, initial/sleep/recovery state, one pre-sleep
request outcome, one sleep-time request outcome, wake/fallback method, one
post-recovery request outcome, timing buckets, and sanitized state-transition
logs. Exclude all identifiers, credentials, photographs, and raw payloads.

### PASS CRITERIA

Pass only if the app does not falsely claim a usable connection during sleep,
and after wake or the documented manual fallback it performs a fresh successful
request. Otherwise return `PARTIAL` or `FAIL` with the observed state mismatch.

### FAILURE CATEGORIES

Use `WAKE_OR_SLEEP_STATE`, `LIFECYCLE_STATE`, `WIFI_HANDOFF_AUTOMATIC`,
`WIFI_ASSOCIATION_MANUAL`, `NETWORK_ROUTE_BINDING`, `LOCAL_HTTP_REACHABILITY`,
`APP_OBSERVABILITY`, `ENVIRONMENT_OR_INTERFERENCE`, or
`PRIVACY_EVIDENCE_VIOLATION` as applicable.

### RESULT FORMAT TO RETURN

Return one record using the shared operator result schema. Include pre-sleep,
sleep, recovery, and post-recovery `actual` values; do not return only a final
pass/fail label.

---

## Procedure 3: local Wi-Fi loss and restoration

Choose `RICOH-HW-001-WIFI-LOSS-ANDROID` or `RICOH-HW-001-WIFI-LOSS-IOS`.

### TEST ID

`RICOH-HW-001-WIFI-LOSS-ANDROID` or `RICOH-HW-001-WIFI-LOSS-IOS`.

### PURPOSE

Validate that loss of the camera-local Wi-Fi route is detected, does not yield a
false successful HTTP/media state, and can recover after the documented camera
network is restored.

### RELEVANT TASK

`RICOH-HW-001`, local transport and recovery follow-up.

### APP COMMIT / BUILD

Record the exact commit SHA and version/build that implements the observed
local request and recovery behavior.

### HARDWARE

One exact GR III or GR IIIx with a known local Wi-Fi path. Use a separate result
for every camera/model combination.

### FIRMWARE

Record the exact firmware string for the camera on this run.

### PHONE / DEVICE

Record the exact Android or iOS phone/device model; no network or hardware
identifiers beyond the model may be shared.

### OS VERSION

Record the exact OS version and Android API level where available.

### PRECONDITIONS

- The app has just completed one actual local status or bounded-list request.
- The camera has a normal documented control to disable and re-enable its local
  Wi-Fi, or another non-destructive way to interrupt the route.
- Use no private media. A status/list request is sufficient; use one designated
  test item only if transfer interruption is the explicit goal of a separate
  retry case.

### INITIAL STATE

The phone is route-bound to the camera-local network, the camera is awake, and
the app has an honest reachable/connected state.

### STEPS

1. Record identity and a successful pre-loss request.
2. Use the camera's normal Wi-Fi control to interrupt the camera-local network
   once. Do not reset the camera or alter credentials. Record only the abstract
   action `CAMERA_WIFI_INTERRUPTED`.
3. Issue one bounded status/reachability request. Do not retry more than once.
4. Record the app state, error class, route-bound result, and whether it avoided
   silently using cellular or another network.
5. Restore the camera-local Wi-Fi using the normal documented control and allow
   the phone's normal association flow to complete. Do not record the SSID or
   address.
6. Issue one fresh reachability and one status request. Record whether the app
   recovered without a stale success or duplicate operation.
7. Sanitize evidence and restore normal network settings.

### EXPECTED RESULT

The interrupted request fails or enters an explicit recovery state. The app does
not report current status/media success based on cached data alone. After the
camera network is restored, a fresh actual request determines whether recovery
works. A route configured by the OS without a successful request remains
insufficient evidence.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. No Wi-Fi-loss or restoration result is
being asserted; the future record must contain actual outcomes for both
interruption and restoration.

### DATA / LOGS TO CAPTURE

Capture pre-loss, during-loss, and post-restore step outcomes; route-bound
flags; status-code/error class; timing buckets; recovery state; and whether a
request was served from cache. Do not capture addresses, network names,
credentials, filenames, photographs, or raw response data.

### PASS CRITERIA

Pass only if the app detects the loss honestly, avoids claiming a failed request
completed, and succeeds or gives a documented actionable recovery after the
route is restored. Cached display without a fresh request is not a pass.

### FAILURE CATEGORIES

Use `WIFI_ASSOCIATION_MANUAL`, `NETWORK_ROUTE_BINDING`,
`LOCAL_HTTP_REACHABILITY`, `LIFECYCLE_STATE`, `APP_OBSERVABILITY`,
`ENVIRONMENT_OR_INTERFERENCE`, or `PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record with separate actual outcomes for pre-loss,
loss, and restore. Include a follow-up if the interruption could not be
isolated from an OS network switch.

---

## Procedure 4: application backgrounding

Choose `RICOH-HW-001-BACKGROUND-ANDROID` or `RICOH-HW-001-BACKGROUND-IOS`.

### TEST ID

`RICOH-HW-001-BACKGROUND-ANDROID` or `RICOH-HW-001-BACKGROUND-IOS`.

### PURPOSE

Observe what happens when the app is backgrounded during a safe local request or
one authorized single-item transfer, without assuming that either mobile OS
grants uninterrupted background execution.

### RELEVANT TASK

`RICOH-HW-001`, lifecycle and interruption-tolerant transfer assumptions.

### APP COMMIT / BUILD

Record the exact commit SHA and version/build. Do not use a foreground-only
build's result to claim background support.

### HARDWARE

One exact standard GR III or GR IIIx with a reachable local path and a
non-sensitive test item only if a transfer is selected.

### FIRMWARE

Record the exact camera firmware.

### PHONE / DEVICE

Record the exact phone/device model and platform. Do not record device IDs.

### OS VERSION

Record the exact Android API/OS or iOS version.

### PRECONDITIONS

- The app has completed a fresh local request immediately before this case.
- Use a metadata-only request by default. Select a single-item transfer only if
  a designated non-sensitive test item and an approved isolated destination are
  available.
- Do not use force-quit; that is the process-termination case.

### INITIAL STATE

The camera is awake and reachable, the app is foregrounded, permissions needed
by the selected operation are granted, and the result form is blank except for
identity/precondition data.

### STEPS

1. Record identity and a pre-background reachability result.
2. Start one metadata request or one authorized single-item transfer. Record its
   operation ID only if the app supplies a locally generated opaque ID; never
   record filenames or tokens.
3. Send the app to the background using the normal Home/gesture action. Do not
   lock into a claim that the OS must keep the operation running.
4. After a bounded interval of 30–60 seconds, return to the app. Record whether
   the operation completed, paused, failed, or was cancelled, and whether the
   app can explain the state.
5. If the build promises retry/resume, invoke the documented one-time action
   after confirming the camera-local route. Do not perform an unbounded retry.
6. Issue one fresh status/reachability request and check that the UI does not
   report completion without an actual completion observation.
7. Sanitize and restore the normal foreground state.

### EXPECTED RESULT

The result may show an OS-permitted pause or cancellation. The required
behavior is honest state, durable or clearly recoverable work, and no duplicate
or falsely completed operation. A foreground success does not establish
background support.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. A future record must state what the OS
and app actually did while backgrounded rather than infer it from foreground
behavior.

### DATA / LOGS TO CAPTURE

Capture pre-background and post-return request outcomes, operation state
(`COMPLETED`, `PAUSED`, `CANCELLED`, `FAILED`, or `UNKNOWN`), timing bucket,
retry/resume action and outcome, OS version, and sanitized lifecycle logs. Do
not include media content, names, credentials, or device/network identifiers.

### PASS CRITERIA

Pass only if the app's observed background behavior matches its documented
promise and the returned state is honest and recoverable. If the OS pauses work
and the app clearly reports that limitation, return `PARTIAL` rather than
`FAIL` for an unsupported background guarantee.

### FAILURE CATEGORIES

Use `LIFECYCLE_STATE`, `MEDIA_OPERATION`, `NETWORK_ROUTE_BINDING`,
`LOCAL_HTTP_REACHABILITY`, `APP_OBSERVABILITY`, `ENVIRONMENT_OR_INTERFERENCE`,
or `PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record with the operation's state before backgrounding,
while backgrounded if observable, and after returning. Include the documented
promise and actual result separately.

---

## Procedure 5: process termination and restart

Choose `RICOH-HW-001-TERMINATION-ANDROID` or `RICOH-HW-001-TERMINATION-IOS`.

### TEST ID

`RICOH-HW-001-TERMINATION-ANDROID` or `RICOH-HW-001-TERMINATION-IOS`.

### PURPOSE

Determine whether terminating and reopening the application loses, duplicates,
or falsely completes a safe local operation, and whether the application can
reconcile camera reachability and durable work after restart.

### RELEVANT TASK

`RICOH-HW-001`, process-lifecycle and durable-queue assumptions.

### APP COMMIT / BUILD

Record the exact commit SHA and version/build under test.

### HARDWARE

One exact GR III or GR IIIx and the same controlled camera-local path used by
the run. Use a non-sensitive test item only if the operation is a transfer.

### FIRMWARE

Record the exact firmware for this run.

### PHONE / DEVICE

Record the exact Android or iOS phone/device model. Do not record identifiers.

### OS VERSION

Record the exact OS version and Android API level where available.

### PRECONDITIONS

- A safe metadata operation or authorized one-item transfer can be started.
- The operator knows the platform's normal force-stop/force-quit gesture. Do
  not remove app data or uninstall the app.
- No camera reset, media deletion, or firmware change is allowed.

### INITIAL STATE

The app is foregrounded, the camera is awake/reachable, and the operation has
not started. The result form contains identity fields.

### STEPS

1. Perform and record one fresh reachability check.
2. Start exactly one selected safe operation and wait until the app shows a
   clearly non-terminal state or observable progress. Do not capture the media.
3. Force-stop/force-quit the app using the normal OS mechanism. Do not clear
   storage, revoke permissions, or kill unrelated services.
4. Reopen the same build. Record startup state before any retry: pending,
   failed, completed, lost, or unknown.
5. Allow the app to re-establish the camera-local route if necessary. Issue one
   fresh status/reachability request.
6. Use the documented recovery action at most once. Record whether the app
   resumed, restarted safely, or refused to retry. Do not infer byte-level
   integrity from a completion banner.
7. Sanitize evidence and restore the normal app/camera state.

### EXPECTED RESULT

An interrupted operation is not silently marked complete. The app either
retains enough state to recover safely, reports that it cannot resume, or
explicitly marks the work failed. A retry must not create a duplicate or hide a
missing result.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. The operator must record the state
before termination, after restart, and after any one-time recovery action.

### DATA / LOGS TO CAPTURE

Capture operation state immediately before termination, state after restart,
fresh reachability outcome, recovery action/outcome, duplicate indication,
timing buckets, and sanitized lifecycle/queue logs. Omit filenames, media,
tokens, raw IDs, and network identities.

### PASS CRITERIA

Pass only if restart produces an honest, deterministic state and the documented
recovery path avoids duplicate or falsely complete work. If the build makes no
resume promise, a clear safe failure may be `PARTIAL`, not evidence of resume
support.

### FAILURE CATEGORIES

Use `LIFECYCLE_STATE`, `MEDIA_OPERATION`, `LOCAL_HTTP_REACHABILITY`,
`NETWORK_ROUTE_BINDING`, `APP_OBSERVABILITY`, `PROCEDURE_OR_OPERATOR_ERROR`,
or `PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record with before-termination, after-restart, and
recovery actual outcomes. Include `follow_up_required` if integrity could not
be independently established.

---

## Procedure 6: permission denial and recovery

Choose `RICOH-HW-001-PERMISSION-ANDROID` or `RICOH-HW-001-PERMISSION-IOS`.

### TEST ID

`RICOH-HW-001-PERMISSION-ANDROID` or `RICOH-HW-001-PERMISSION-IOS`.

### PURPOSE

Verify that denial of a permission required by a specific operation produces an
actionable state, does not create a false connection, and can be recovered when
the operator later grants the permission.

### RELEVANT TASK

`RICOH-HW-001`, platform permission and honest-state assumptions.

### APP COMMIT / BUILD

Record the exact commit SHA and version/build. The permission prompts and
diagnostics must belong to this build.

### HARDWARE

One exact standard GR III or GR IIIx. No media content is needed for the
Bluetooth/local-network denial portion.

### FIRMWARE

Record the exact camera firmware.

### PHONE / DEVICE

Record the exact Android or iOS phone/device model. Do not record account or
hardware identifiers.

### OS VERSION

Record the exact OS version and Android API level where available.

### PRECONDITIONS

- Use a test phone/profile where changing the selected app permission will not
  disrupt unrelated work.
- Begin with the minimum permissions required by the selected operation
  granted, so a denial can be isolated.
- Do not guess permission names across OS versions. Test only classes shown by
  the current OS, such as Bluetooth/nearby devices, local network/Wi-Fi, or
  Photos when an actual transfer requires it.
- Do not deny a permission for an unrelated application.

### INITIAL STATE

The app is stopped, the camera is available, and the selected permission is
granted before the denial branch begins.

### STEPS

1. Record identity and a successful permission-granted baseline request.
2. Revoke or deny exactly one relevant permission using the normal OS flow.
   Record only the permission class and `DENIED`, not a settings screenshot with
   unrelated data.
3. Relaunch the app and attempt only the operation that requires the denied
   permission. Record the visible state, actual request result, and whether the
   app explains the needed action.
4. Confirm that the app does not claim paired, reachable, current, or imported
   state solely because a previous attempt succeeded.
5. Restore the permission through the normal OS flow and repeat one bounded
   request. Record whether recovery occurs without reinstalling or clearing app
   data.
6. Sanitize the record and restore the phone's original permission state if the
   test policy requires it.

### EXPECTED RESULT

The denied operation fails predictably with an actionable state, no sensitive
data is exposed, and granting the permission allows a new actual request to
determine recovery. A permission not requested by the build is `NOT_REQUESTED`,
not a hidden success.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. The future record must distinguish the
permission-granted, denied, and restored observations.

### DATA / LOGS TO CAPTURE

Capture permission class, before/denied/restored outcomes, app state, request
status/error class, and sanitized prompt/diagnostic text. Do not retain
permission screenshots with network names, photos, accounts, or identifiers.

### PASS CRITERIA

Pass only if denial is handled honestly and recovery after grant is explicit.
If the operation cannot be isolated because the OS or build cached a prior
authorization, return `UNKNOWN` or `PARTIAL` and explain why.

### FAILURE CATEGORIES

Use `PERMISSION_OR_USER_ACTION`, `LIFECYCLE_STATE`, `LOCAL_HTTP_REACHABILITY`,
`BLE_DISCOVERY`, `MEDIA_OPERATION`, `APP_OBSERVABILITY`,
`ENVIRONMENT_OR_INTERFERENCE`, or `PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record with separate permission-granted, denied, and
restored actual outcomes. Include the exact permission class and platform
version, but no raw settings capture or credential.

---

## Procedure 7: interrupted retry and resume

Choose `RICOH-HW-001-RETRY-ANDROID` or `RICOH-HW-001-RETRY-IOS`.

### TEST ID

`RICOH-HW-001-RETRY-ANDROID` or `RICOH-HW-001-RETRY-IOS`.

### PURPOSE

Challenge durable transfer/retry assumptions with one authorized non-sensitive
media item and one controlled local-network interruption, while distinguishing
retry-from-start from true resume.

### RELEVANT TASK

`RICOH-HW-001`, durable queue, partial-transfer, and recovery assumptions.

### APP COMMIT / BUILD

Record the exact commit SHA and version/build. The build must expose enough
state to tell queued, in-progress, interrupted, retrying, completed, and failed
outcomes apart.

### HARDWARE

One exact GR III or GR IIIx with one pre-existing, explicitly authorized,
non-sensitive test item. Do not use a private photograph merely to satisfy this
case. Do not delete or alter the camera item.

### FIRMWARE

Record the exact camera firmware.

### PHONE / DEVICE

Record the exact Android or iOS phone/device model, without device identifiers.

### OS VERSION

Record the exact OS version and Android API level where applicable.

### PRECONDITIONS

- The baseline local path and one-item transfer have already been observed or
  the result explicitly identifies the missing prerequisite.
- The app can transfer to an isolated test destination without opening or
  sharing the content.
- The operator can interrupt and restore the camera-local network using a
  documented non-destructive action.
- The operator will not capture, hash-share, upload, or retain the media in
  shared evidence. If byte-level integrity is not exposed by the app, say so.

### INITIAL STATE

The camera-local route is reachable, the app has no pending operation for this
test item, and the result form contains exact identity fields.

### STEPS

1. Record a fresh local reachability result and select the single authorized
   test item. Map it to `item-1`; do not record its filename or path.
2. Start one transfer and allow enough progress for the app to expose an
   in-progress state, if the build permits. Record only a progress bucket.
3. Interrupt the camera-local Wi-Fi once using the documented control. Do not
   reset the camera or modify the item.
4. Record the app's state and wait for its bounded timeout/queue transition.
5. Restore the camera-local route and confirm actual reachability once.
6. Invoke the documented retry/resume action exactly once. Record whether the
   build resumes from a checkpoint, restarts from zero, or cannot continue.
7. Record completion, duplicate detection, integrity result if the build
   exposes one, and size/duration buckets. Do not inspect or share the media
   content.
8. Sanitize evidence and remove only the isolated local test copy if test policy
   permits. Never delete the camera's source item.

### EXPECTED RESULT

The interrupted operation is visibly incomplete or failed before recovery. The
post-recovery action is classified as `RESUME`, `RETRY_FROM_START`, or
`NOT_SUPPORTED/UNKNOWN` based on explicit app evidence. Completion is not
claimed from a stale pre-interruption state, and duplicate/corrupt output is
not hidden.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. No transfer was interrupted or
resumed; a future result must supply explicit operation-state and integrity
observations.

### DATA / LOGS TO CAPTURE

Capture operation mode, progress buckets, interruption outcome, route restoration
outcome, retry/resume classification, completion/duplicate/integrity indicators,
size and timing buckets, and sanitized queue logs. Do not capture the media,
filename, content hash, network identity, credential, or raw payload.

### PASS CRITERIA

Pass only if the build honestly distinguishes interruption from completion and
the documented retry/resume behavior produces one valid logical result without
duplicate or silent corruption. If the build does not promise resume, a safe
retry-from-start may be `PARTIAL`, not `SUPPORTED` resume evidence.

### FAILURE CATEGORIES

Use `MEDIA_OPERATION`, `LIFECYCLE_STATE`, `NETWORK_ROUTE_BINDING`,
`LOCAL_HTTP_REACHABILITY`, `APP_OBSERVABILITY`,
`ENVIRONMENT_OR_INTERFERENCE`, or `PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record with before-interruption, interrupted,
restored-route, and post-retry actual outcomes. Set transfer capability to
`UNKNOWN` when integrity cannot be established rather than guessing.

---

## Procedure 8: model and firmware expansion

Use one result per target and choose a platform-specific ID:

- `RICOH-HW-001-EXPAND-GRIII-HDF-ANDROID` or `...-IOS`
- `RICOH-HW-001-EXPAND-GRIIIX-HDF-ANDROID` or `...-IOS`
- `RICOH-HW-001-EXPAND-GRIV-ANDROID` or `...-IOS`

No GR IV HDF test ID is defined in this planning procedure. GR IV HDF remains
research-only and `UNKNOWN` in the capability matrix; an operator must not
invent an ID or run an unapproved variant procedure. Add a separately reviewed
ID only after an authoritative product/source reference establishes that the
variant is in scope.

### TEST ID

One exact ID from the list above. Do not place multiple models or firmware
versions in one result.

### PURPOSE

Determine whether baseline assumptions transfer to GR III HDF, GR IIIx HDF, and
GR IV without silently inheriting support from standard GR III/GR IIIx evidence.
Capture explicit model/firmware gates and capability differences needed by the
capability model and adapter boundaries.

### RELEVANT TASK

`RICOH-HW-001`, model/firmware expansion after the standard baseline;
dependencies are `RICOH-RESEARCH-002` and `RICOH-RESEARCH-003`.

### APP COMMIT / BUILD

Record the exact app commit SHA and installed version/build. Use the same build
across comparison runs where practical, but still record it in every result.

### HARDWARE

Exactly one target camera: GR III HDF, GR IIIx HDF, or GR IV as named by the
test ID. Do not substitute a visually similar model or infer the variant from a
generic Bluetooth label.

### FIRMWARE

Record the exact firmware string for this target. Do not update firmware for the
test. If the camera's firmware is outside the researched range, continue only
if safe and mark the affected capability `UNKNOWN` pending review.

### PHONE / DEVICE

Record the exact Android or iOS phone/device model. Use a separate record for
each platform and do not share phone identifiers.

### OS VERSION

Record the exact Android API/OS version or iOS version for the run.

### PRECONDITIONS

- The standard baseline procedure has a returned result, but no capability is
  inherited automatically.
- The target camera is available without a reset, firmware modification, or
  credential collection.
- The app build's documented model/firmware support gate is known to the
  operator; do not infer it from community endpoint names.
- Use a non-sensitive media fixture for the controlled operation, or select
  metadata-only mode and leave transfer `UNKNOWN`.
- All exact identity fields can be captured without serials, MACs, SSIDs, or
  other prohibited values.

### INITIAL STATE

The target camera is not actively connected to another device, is in its normal
documented Bluetooth/Wi-Fi configuration, and the app has no selected camera.
Use the same bounded initial state and platform branch as the baseline.

### STEPS

1. Record the exact target model, firmware, app commit/build, phone model, OS,
   platform, and initial camera state.
2. Run the baseline steps for discovery/pairing, one wake or manual fallback,
   actual local reachability, status, one bounded media page, and one selected
   controlled operation. Use the target's own result; do not copy expected
   values from a standard model.
3. Record every explicit model/firmware gate, unavailable control, changed
   status field, changed media shape, and platform-specific prompt in redacted
   form. Capture field names/types, not raw values that contain identifiers.
4. If a step is rejected by an explicit supported/unsupported response, record
   that response class and the exact step. If it times out, keep capability
   `UNKNOWN` or `PARTIAL`; do not call it unsupported without evidence.
5. Sanitize the record and keep it independent from every other model result.
6. Restore normal camera and phone state without reset or firmware change.

### EXPECTED RESULT

The target either completes the same bounded path, completes only a subset, or
returns an explicit model/firmware/platform limitation. A standard GR III/GR
IIIx result must not be used to fill an HDF or GR IV cell. Differences in BLE
handoff, local HTTP, status fields, media listing, or controlled operation are
recorded as capability-specific observations.

### ACTUAL RESULT

`NOT_RUN` for this procedure definition. No HDF or GR IV hardware result is
available; each target requires its own operator record.

### DATA / LOGS TO CAPTURE

Capture exact model/firmware and platform/build identity; each bounded step's
actual outcome; explicit support gates; redacted status/media schema shape;
transport/handoff path; status classes and timing buckets; and follow-ups. Do
not capture serials, MACs, SSIDs, credentials, photographs, raw protocol
payloads, or copied community code.

### PASS CRITERIA

Pass only for the exact target if all required baseline steps and one controlled
operation have explicit actual evidence. An explicit supported subset is
`PARTIAL` when other capabilities are gated or untested. A target that is not
available or lacks exact identity data is `NOT_RUN`, not unsupported.

### FAILURE CATEGORIES

Use `MODEL_OR_FIRMWARE_GATE`, `BLE_DISCOVERY`, `BLE_PAIRING`,
`WAKE_OR_SLEEP_STATE`, `WIFI_HANDOFF_AUTOMATIC`, `WIFI_ASSOCIATION_MANUAL`,
`NETWORK_ROUTE_BINDING`, `LOCAL_HTTP_REACHABILITY`,
`STATUS_RESPONSE_OR_SCHEMA`, `MEDIA_LISTING`, `MEDIA_OPERATION`,
`APP_OBSERVABILITY`, `ENVIRONMENT_OR_INTERFERENCE`, or
`PRIVACY_EVIDENCE_VIOLATION`.

### RESULT FORMAT TO RETURN

Return one shared-schema record for one target model, one firmware, one phone,
one OS, one platform, and one app build. Include explicit comparison notes to
the standard baseline only as sanitized observations; do not copy a capability
status across records.

---

## Operator result schema

The following is the minimum `/hardware-result` integration shape. The values
below are placeholders, not evidence. A future operator must replace every
required placeholder with an actual value or return `NOT_RUN` with a reason.

```yaml
test_id: RICOH-HW-001-BASE-ANDROID
related_task: RICOH-HW-001
application:
  commit_sha: '<immutable commit SHA>'
  version: '<application version>'
  build: '<application build number/channel>'
hardware:
  model: '<exact camera model>'
  firmware: '<exact firmware string>'
phone:
  device_model: '<exact phone/device model>'
  os: 'Android <exact version>'
  api_level: '<Android API level or null for iOS>'
run:
  date_utc: '<YYYY-MM-DD>'
  platform: 'ANDROID|IOS'
  operator_run_ref: '<non-identifying run reference>'
  initial_state: '<sanitized camera/app/network state>'
  preconditions: 'PASS|FAIL|NOT_RUN'
steps:
  - id: 'S01'
    action: '<short action label>'
    expected: '<expected observation>'
    actual: '<what the operator observed; never leave blank>'
    outcome: 'PASS|FAIL|PARTIAL|NOT_RUN'
  - id: 'S02'
    action: '<short action label>'
    expected: '<expected observation>'
    actual: '<what the operator observed; never leave blank>'
    outcome: 'PASS|FAIL|PARTIAL|NOT_RUN'
observations:
  permissions:
    bluetooth_or_nearby: 'GRANTED|DENIED|NOT_REQUESTED|UNKNOWN'
    local_network_or_wifi: 'GRANTED|DENIED|NOT_REQUESTED|UNKNOWN'
    photos_if_required: 'GRANTED|DENIED|NOT_REQUESTED|UNKNOWN'
  discovery: 'PASS|FAIL|NOT_RUN'
  pairing: 'PASS|FAIL|NOT_RUN'
  wake: 'PASS|FAIL|NOT_OFFERED|NOT_RUN|UNKNOWN'
  wifi_handoff: 'AUTO_SUCCESS|AUTO_FAILED|MANUAL_USED|NOT_OFFERED|NOT_RUN'
  local_route_bound: 'PASS|FAIL|UNKNOWN'
  local_http_status_class: '2xx|4xx|5xx|TIMEOUT|UNKNOWN'
  local_http_timing_bucket: '<5s|5-15s|>15s|TIMEOUT|UNKNOWN'
  status: 'PASS|FAIL|NOT_RUN'
  status_field_shape: '<redacted field names/types only>'
  media_list:
    count_bucket: '0|1-5|6-20|>20|UNKNOWN'
    parseable: 'YES|NO|UNKNOWN'
    pagination_signalled: 'YES|NO|UNKNOWN'
  controlled_media_operation:
    mode: 'METADATA_ONLY|SINGLE_ITEM_TRANSFER|NOT_RUN'
    outcome: 'PASS|FAIL|PARTIAL|NOT_RUN'
    size_bucket: '<bucket or NOT_APPLICABLE>'
    duration_bucket: '<bucket or NOT_APPLICABLE>'
    queue_or_integrity_observation: '<sanitized observation>'
  lifecycle: 'FOREGROUND|BACKGROUND|SLEEP|RESTARTED|NOT_TESTED'
evidence:
  actual_result: 'PASS|FAIL|PARTIAL|NOT_RUN'
  failure_categories: []
  sanitized_log_reference: '<approved redacted reference or NONE>'
  evidence_quality_by_capability:
    - capability: 'BLE_DISCOVERY|BLE_PAIRING|WAKE|WIFI_HANDOFF|LOCAL_HTTP|STATUS|MEDIA_LIST|MEDIA_OPERATION|LIFECYCLE'
      capability_status: 'SUPPORTED|PARTIAL|UNSUPPORTED|UNKNOWN'
      evidence_quality: 'UNKNOWN'
      evidence_reference: '<step IDs or sanitized reference>'
  follow_up_required: []
privacy:
  prohibited_data_included: 'NO'
  sanitized_by_operator: 'YES'
  credentials_collected: 'NO'
  photographs_shared: 'NO'
  gps_shared: 'NO'
  serials_macs_ssids_shared: 'NO'
```

### Schema rules

- `actual` is mandatory for every attempted step. `NOT_RUN` requires a reason
  in the actual text and must not be represented as success.
- `application.commit_sha`, `application.build`, `hardware.model`,
  `hardware.firmware`, `phone.device_model`, and `phone.os` are mandatory for
  an executable result. Missing identity produces `NOT_RUN`.
- `capability_status` and `evidence_quality` are never merged into one field.
  For example, a manual Wi-Fi success can be `PARTIAL` for automatic handoff
  while its local reachability row is independently assessed.
- The placeholder `evidence_quality: UNKNOWN` must remain `UNKNOWN` until a
  later result contains explicit operator evidence. This planning document does
  not assign `HARDWARE-VERIFIED` anywhere.
- `UNSUPPORTED` requires an explicit model/firmware/platform limitation or
  repeatable approved evidence, not one timeout or a missing permission.
- Shared evidence is sanitized-only. The result must be rejected if any
  credential, photograph, GPS value, serial, MAC, SSID, precise network
  address, filename, raw payload, or unnecessary identifier appears.

## Architecture and fixture observations to extract

After a human result is accepted, reviewers may use only its sanitized
observations to update planning artifacts:

- **Transport boundary:** whether BLE discovery/pairing was distinct from local
  Wi-Fi reachability and whether the app needed a manual handoff.
- **Route boundary:** whether Android required explicit network binding and
  whether iOS's configured state differed from actual reachability.
- **Protocol adapter boundary:** request labels and redacted schema shapes for
  ping/reachability, status, bounded list, item metadata, and the selected
  operation. Do not promote community endpoint names to a contract without
  separate evidence.
- **Capability model:** one status/evidence row per model, firmware, phone, OS,
  and platform combination. Never fill an untested cell from a neighboring
  model.
- **Fixture safety:** fixtures may contain redacted response shape, status
  classes, count buckets, timing buckets, and failure transitions only. They
  must not contain real credentials, photographs, raw addresses, serials,
  MACs, SSIDs, or copied incompatible source code.
- **Lifecycle design:** observed transitions among connected, sleeping,
  recovering, backgrounded, terminated, retrying, and completed states, with
  explicit uncertainty where the OS prevented observation.

No accepted result may be summarized as "Ricoh works". It must state exactly
which capability, on which exact combination, through which path, with which
evidence quality, and which gaps remain.

## Planning verification of this document

- No hardware was operated.
- No application source, task state, or capability result was edited.
- No dependency was installed and no subagent was invoked.
- All required hardware-test-planner headings are present for the baseline and
  every follow-up procedure.
- The baseline is bounded to discovery/pairing, wake or manual Wi-Fi fallback,
  local reachability, basic status, bounded listing, and one controlled media
  operation.
- Follow-ups cover sleep, Wi-Fi loss, backgrounding, process termination,
  permission denial, retry/resume, and model/firmware expansion.
- The result schema requires app commit/build, camera model/firmware, phone,
  OS, step-level expected/actual evidence, logs, outcome, capability status,
  evidence quality, and privacy checks.
