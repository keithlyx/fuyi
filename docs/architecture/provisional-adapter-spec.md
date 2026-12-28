# Specification: Experimental manual-Wi-Fi adapter boundary

**Status:** Spec-only; implementation not authorized
**Task:** `RICOH-ADAPTER-SPEC-001`
**ADR:** `docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md`
**Evidence input:** `docs/research/community-source-audit-2026-09-19.md`

## Objective

Define the narrowest possible future experiment for learning from a test camera
without copying community source or presenting uncertain behavior as product
support. This document is a boundary and acceptance contract, not a protocol
specification and not an authorization to implement.

## Non-negotiable status

- Disabled by default and protected by a compile-time/installation kill switch;
  any runtime control may only further restrict the experiment.
- Experimental/unverified language is mandatory in any future UI or evidence.
- No capability matrix cell may be changed by an experiment alone.
- No `SUPPORTED` or `HARDWARE-VERIFIED` result may be generated without the
  approved exact-combination hardware result workflow.
- The current repository has no committed application build suitable for a
  physical run; a future implementation must use a reviewed/stamped commit.

## Proposed boundary

### Entry conditions

A future implementation may run only when all are true:

1. Human/legal review has approved the chosen source/fact provenance and reuse
   disposition. No code or extracted definitions may be copied without that
   approval and required notices.
2. A human-approved task selects the exact transport implementation and any
   dependency, with purpose, health, licence, security, native footprint,
   alternatives, lock-in, and removal cost recorded.
3. The experiment is enabled explicitly on a test-designated build/device. The
   default and failure state is disabled.
4. A reviewed/stamped application commit/version/build and exact camera/firmware,
   phone, and OS identity are available for the physical procedure.

### Allowed experiment

The experiment may expose only these abstract operations:

- `MANUAL_LOCAL_WIFI_REACHABILITY`: one actual request bound to the selected
  camera-local route, with association/configuration kept separate from
  reachability;
- `READ_STATUS_SHAPE`: one read-only status observation retaining only approved
  model/firmware/battery/storage field names or types after redaction;
- `BOUNDED_MEDIA_PAGE`: one small bounded page with count/size/timing buckets
  and no original filenames or image bytes;
- `READ_ONE_SAFE_MEDIA_METADATA`: one explicitly non-sensitive test item only if
  the operator confirms it is safe and the result remains metadata-only.

These names describe experiment outcomes, not Ricoh endpoint paths. A future
adapter must keep candidate paths/private transport details inside its adapter
boundary and must not expose them to UI, diagnostics, or public contracts.

### Explicitly prohibited

The experiment must not perform:

- BLE writes or automatic BLE-to-Wi-Fi handoff claims;
- camera setting writes, shutter, focus, live view, firmware, power-off, or
  transfer operations;
- broad media enumeration, thumbnails containing image content, or private
  media access;
- arbitrary user-entered hosts/URLs/endpoints;
- packet capture, third-party BLE/GATT tooling, auth bypass, or service-mode
  access;
- persistence, queueing, background transfer, or cloud upload;
- storage/display/export of credentials, photos, EXIF/GPS, filenames, serials,
  MAC/BLE addresses, UUIDs, SSIDs, precise IPs, raw URLs, headers, bodies, or
  payloads.

## Outcome contract

Every operation returns a sanitized record with:

- `mode: EXPERIMENTAL_MANUAL_WIFI`;
- explicit `SUCCESS`, `PARTIAL`, `UNKNOWN`, `ACTION_REQUIRED`, `NOT_RUN`, or
  `ERROR` outcome;
- separate `capabilityStatus` and `evidenceQuality`, initially `UNKNOWN`;
- route-bound observation flag and association/configuration observation kept
  separate;
- status classes, timing/count buckets, redacted field names/types, normalized
  error category, and a safe follow-up action;
- no raw response or candidate endpoint in the returned record.

An observed read-only result may inform a human-reviewed follow-up, but it cannot
prove automatic handoff, model parity, transfer support, background behavior, or
production compatibility.

## Provenance and clean-room rule

The source audit is a research register, not a code source. A future implementer
must:

- use the audit's facts only as hypotheses and record references;
- independently author interfaces and code without copying candidate source or
  extracted definitions;
- preserve notices only when human/legal review authorizes reuse;
- stop when provenance, licence scope, or reverse-engineering legality is unclear;
- avoid adding a dependency solely because a community project uses it.

The unlicensed/APK-derived candidates remain reference-only pending human/legal
review. The MIT/BSD candidates remain clean-room/reference candidates, not
automatic dependencies.

## Hardware evidence required

Before any experimental result is used in architecture or capability planning,
the human operator must return the approved schema for the exact:

- application commit/version/build;
- camera model and firmware;
- phone model and Android/iOS version;
- date, preconditions, steps, expected/actual outcomes;
- sanitized status/media observations and privacy checklist.

The first target remains a standard GR III or GR IIIx baseline. HDF and GR IV
must be tested separately; no result propagates between models or firmware.

## Verification required for any future implementation

Before a future adapter task can be considered complete:

- unit tests prove the default-disabled and kill-switch paths;
- contract tests prove route binding is required for success;
- redaction/privacy tests reject prohibited data and candidate claims;
- offline tests cover timeout, sleep, route loss, malformed data, cancellation,
  and no-media cases;
- dependency/security/licence review passes;
- independent code review and deterministic repository checks pass;
- human hardware results are accepted separately through `/hardware-result`.

No implementation task is created or dependency-ready by this specification.
