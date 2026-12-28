# RICOH-HW-EXEC-001 Hardware Readiness Gate

Date: 2026-09-19
Related task: `RICOH-HW-EXEC-001`
Procedure: `docs/testing/physical-camera-feasibility-spike.md`
Status: `BLOCKED — HUMAN HARDWARE GATE`
Selected first path: `RICOH-HW-001-BASE-ANDROID` on a standard GR III

Operator inquiry: the required physical camera, exact firmware, test phone,
operator approval, and supported Android build environment are not currently
available. This is a readiness blocker, not a hardware test result; no
`NOT_RUN` result record or capability status is being fabricated.

## Software readiness

- `RICOH-SPIKE-001` is complete with independent review and deterministic
  verification: `tasks/evidence/spike-verification-2026-09-19.md`.
- The harness is intentionally transport-free. Route-dependent operations
  report `ACTION_REQUIRED`/`UNKNOWN`; no protocol or hardware result exists.
- The current repository HEAD is
  `701e4721f3f0d151bbabb7672faee2b6c4d3393b`, but the application source is
  still uncommitted in the worktree. This HEAD does not describe the installed
  application source. Do not stamp or run a physical test from this tree.
- `spike/diagnostics/buildInfo.json` remains all-null. A human-approved,
  reviewed commit containing the application source must exist before running
  `npm run spike:stamp -- --build <number> --channel spike` and producing a
  test build. The exact stamped values must be recorded in the result.
- Android SDK and Xcode are unavailable on this Windows host. A supported build
  environment and its exact output are required.

## Required human inputs

1. Product-owner/hardware-operator approval for physical camera operations,
   permission changes, any local credential entry, and sharing sanitized
   evidence.
2. A test-designated standard Ricoh GR III or GR IIIx, with exact firmware
   available and no sensitive media needed for the selected operation.
3. A test phone and platform. Run Android and iOS as separate records when both
   are available; record exact phone model, OS version, and Android API level.
4. A reviewed/stamped application build whose commit SHA, version, and build
   number exactly identify the installed source.
5. A human operator able to follow the approved procedure without packet
   capture, third-party BLE/GATT tools, manually entered community endpoints,
   firmware changes, resets, or sharing prohibited data.

## First execution records

The first requested baseline is:

- `RICOH-HW-001-BASE-ANDROID` — standard GR III, Android

The iOS baseline remains a separate later record when its device/build
environment is available:

- `RICOH-HW-001-BASE-IOS`

Each result must use the operator schema in the procedure and include exact
identity fields, step-level expected/actual outcomes, sanitized observations,
capability status separately from evidence quality, and the privacy checklist.
Missing identity or sanitized evidence is `NOT_RUN`/`PARTIAL`, never an inferred
pass. A manual Wi-Fi result must not be promoted to automatic BLE handoff
support.

## Gate decision

No physical operation is started by this record. `RICOH-HW-EXEC-001` remains
`BLOCKED` until the human inputs above and a supported build/device combination
are available. No `HARDWARE-VERIFIED` status is assigned.
