# Feasibility harness (`RICOH-SPIKE-001`)

**Status:** Implemented diagnostic spike; no hardware evidence, no production
architecture selected
**Boundary:** Disposable, isolated `spike/` tooling. It is **not** the production
`CameraAdapter`, capability model, persistence layer, sync queue, or product
navigation.

This document is the technical record for the smallest diagnostic build required
by the human-operated procedure in
`docs/testing/physical-camera-feasibility-spike.md` (`RICOH-HW-001`). It records
what the harness does, what it deliberately refuses to claim, and the exact
commands and identity mechanism the operator must use.

## Purpose and procedure mapping

The harness exposes exactly six bounded operations. Each maps to a procedure
step and reports one of `SUCCESS`, `PARTIAL`, `UNKNOWN`, `ACTION_REQUIRED`,
`NOT_RUN`, or `ERROR`.

| Harness operation      | Procedure step                      | Runtime behaviour in this spike                                                                             |
| ---------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `DISCOVERY_PAIRING`    | Step 3–4 (discover, pair)           | `ACTION_REQUIRED`: no native BLE port exists, so no scan/pair result is claimed.                            |
| `WAKE_HANDOFF`         | Step 5 (one wake/handoff attempt)   | `ACTION_REQUIRED`: automatic handoff stays `UNKNOWN`; a manual fallback never upgrades it.                  |
| `MANUAL_WIFI_FALLBACK` | Step 6 (manual Wi-Fi)               | `ACTION_REQUIRED`: association is an OS action and is explicitly separated from reachability.               |
| `LOCAL_REACHABILITY`   | Step 7 (actual route-bound request) | `ACTION_REQUIRED` until a sanctioned route-bound transport is wired; never a default-route success.         |
| `BASIC_STATUS`         | Step 8 (basic status)               | Same route gate; on success records only redacted field names/types.                                        |
| `BOUNDED_MEDIA_PAGE`   | Step 9 (one max-five-item page)     | Same route gate; bounded to `MAX_MEDIA_PAGE_SIZE = 5`; over-bound responses are `PARTIAL`, never `SUCCESS`. |

The one safe protocol slice permitted by the research is **not executed**. The
research records candidate endpoint names as `COMMUNITY-DOCUMENTED` only and
states they must not become a contract before hardware evidence. Therefore the
harness ships a transport seam (`spike/diagnostics/transport.ts`) whose default
runtime implementation performs **no** protocol call and returns
`ACTION_REQUIRED` with a clear reason. Wiring a sanctioned native route-bound
transport is the operator/provisioning step that flips those operations from
`ACTION_REQUIRED` to observed results. See
[Protocol slice decision](#protocol-slice-decision).

## Harness contract

The isolated modules live under `spike/diagnostics/`:

| Module             | Responsibility                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `types.ts`         | Operation ids, explicit outcomes, evidence vocabulary, observation and record shapes.        |
| `buildIdentity.ts` | Resolve an immutable commit/version/build or report `MISSING`; never invent a SHA.           |
| `redaction.ts`     | Redact and fail-closed-detect prohibited data; status/timing/count bucketing; error classes. |
| `platform.ts`      | Explicit Android/iOS/`UNKNOWN` behaviour with official documentation URLs.                   |
| `operations.ts`    | The complete, bounded operation catalog and the five-item media clamp.                       |
| `transport.ts`     | The isolated read-only transport seam; default implementation makes no call.                 |
| `coordinator.ts`   | Assigns outcomes and centrally enforces the no-false-success invariant.                      |
| `record.ts`        | Assembles a sanitized run record and audits it for prohibited patterns.                      |
| `harness.ts`       | Facade wiring identity, coordinator, and record for the root screen.                         |
| `buildInfo.json`   | Versioned identity file, `null` until `npm run spike:stamp` populates it.                    |

The disposable root UI is `spike/DiagnosticHarnessScreen.tsx`, and
`App.tsx` renders only that screen. The foundation placeholder root exists only
in the reviewed working tree and its evidence records; it was never committed,
so it is not recoverable from Git history. The reviewed foundation state is
preserved by the worktree and its verification evidence, and a later reviewed
task owns the real product root.

### No-false-success invariant

`SUCCESS` is assigned only when an observation is **observed** and
**route-bound**. `enforceNoFalseSuccess` downgrades any step claiming `SUCCESS`
without that evidence to `UNKNOWN` and sets `downgradedFromSuccess`. This is
enforced centrally, not left to individual call sites, and is directly covered
by tests.

### Route-bound separation

Association/configuration is never treated as reachability:

- Android: the camera-local network may have no internet and may not be the
  default route; a request must be bound to the selected `Network`.
- iOS: hotspot configuration success does not prove joined, routable, or
  camera-reachable state.
- An observed response that cannot be proven route-bound yields
  `ACTION_REQUIRED`, never `SUCCESS`.

### Build identity and the `NOT_RUN` gate

The procedure requires an exact commit SHA, version, and build before a run. The
harness resolves identity from, in order:

1. a runtime-injected global `__RICOH_SPIKE_BUILD_IDENTITY__` (native/build
   layer), then
2. the versioned `spike/diagnostics/buildInfo.json`.

If neither supplies an exact 40-character hexadecimal commit SHA plus version and
build, the harness reports `MISSING` with the missing fields, `canRun()` is false,
every operation returns `NOT_RUN`, and no transport is invoked. Placeholder
tokens (`unknown`, `latest`, `n/a`, `todo`, …), abbreviated or over-long SHAs,
branch names, angle-bracket placeholders, and non-hexadecimal strings are all
treated as absent. No fallback fabricates a value.

Supplying identity:

```powershell
node scripts/stamp-spike-build.mjs --build 1 --channel spike
# or, passing the same required build number through npm:
npm run spike:stamp -- --build 1 --channel spike
```

`--build` is required; omitting it fails clearly instead of inventing a build
number. This writes the current `git rev-parse HEAD` and `package.json` version.
Run it on the exact commit under test, before building/installing, and record
the same values in the hardware result.

Because the stamp records `HEAD`, the script warns when the working tree is
dirty or ahead of its upstream. A stamp taken from an uncommitted or unpushed
tree attaches a commit SHA that does not describe the installed build, which
would make the hardware result identity misleading. Commit and push the exact
reviewed commit before stamping a physical run; the script keeps the tree's
`buildInfo.json` unstamped until then.

## Evidence and sanitization boundary

Everything leaving the transport seam passes through `redaction.ts`. Retained
values are limited to:

- abstract counts and coarse buckets (`0`, `1-5`, `6-20`, `>20`; `<5s`, `5-15s`,
  `>15s`; status classes `2xx`/`4xx`/`5xx`/`TIMEOUT`/`UNKNOWN`);
- redacted field **names and types** only;
- normalized, non-identifying error classes;
- already-redacted detail strings capped at 120 characters.

Redaction removes URLs (including query strings), IPv4 addresses, MAC addresses,
Bluetooth UUIDs, `.local` hostnames, bearer/assigned credentials, emails,
serial/SSID assignments, Windows/POSIX filesystem paths, camera media filenames
and extensions, EXIF/GPS key assignments, latitude/longitude assignments, and
decimal coordinate pairs. `assembleRunRecord` runs a fail-closed audit over the
serialized steps; the privacy checklist reports `prohibited_data_included: YES`
with the offending step/rule ids if any pattern survives. Every sub-flag
(`credentialsCollected`, `photographsShared`, `gpsShared`,
`serialsMacsSsidsShared`) is derived from the surviving rule categories rather
than hardcoded, so a detected credential, photograph, GPS value, or identifier
can never be reported as `NO`. The root screen shows the same check before any
record preview.

These rules are high-signal structural filters, not proof that arbitrary future
transport data is safe. They cover the prohibited classes the procedure names
explicitly, but a future transport detail field must still be reviewed against
the procedure before it is trusted; a pattern the rules do not recognise would
be caught by the overall `prohibitedDataIncluded` fail-closed audit only if it
matches some rule, so the redaction rules must be extended alongside any new
transport surface.

Never retained or displayed: credentials, photographs/thumbnails/EXIF/GPS,
serials, MAC/BLE addresses/UUIDs, SSIDs, precise private IPs, raw URLs/query
strings, headers, bodies, or full BLE payloads.

## Protocol slice decision

`docs/research/ricoh-protocol-feasibility.md` records `/v1/ping`, `/v1/props`,
and `/v1/photos` as `COMMUNITY-DOCUMENTED` observations from projects whose
licences were not uniformly reusable. Per `AGENTS.md`, `PROJECT_BRIEF.md`, and
the procedure, this task must not:

- copy community code or extracted definitions;
- promote community endpoint names to a contract;
- expose a broad endpoint surface;
- treat community observations as official/support evidence.

Accordingly, the only "protocol slice" implemented here is a **bounded,
read-only seam** with no committed path, no committed host, and no committed
payload shape. A future sanctioned native port may implement the seam; its
evidence quality would then be `HARDWARE-VERIFIED` only after the operator
returns hardware results. Until then every route-dependent capability remains
`UNKNOWN`/`ACTION_REQUIRED`.

No arbitrary user-entered URL/endpoint input exists anywhere in the harness.

## Platform behaviour

| Area                  | Android                                                                 | iOS                                                                     |
| --------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| BLE discovery/pairing | `ACTION_REQUIRED`; cites `BLUETOOTH_SCAN`/`BLUETOOTH_CONNECT` docs.     | `ACTION_REQUIRED`; cites `NSBluetoothAlwaysUsageDescription`.           |
| Wi-Fi association     | `ACTION_REQUIRED`; cites `WifiNetworkSpecifier`/`Network` binding docs. | `ACTION_REQUIRED`; cites `NEHotspotConfigurationManager`.               |
| Reachability          | Requires a route-bound transport; default reports `ACTION_REQUIRED`.    | Requires actual reachability after configuration; config is not enough. |
| Unknown runtime OS    | `UNKNOWN` platform message, no guessed permission model.                | —                                                                       |

Official sources are centralised in `spike/diagnostics/platform.ts` and covered
by tests. No platform source code is reused.

## Native modules and dependencies

**No third-party dependency and no native module were added.** The spike is
TypeScript-only over the existing React Native 0.87.1 foundation. Per
`docs/architecture/native-bridge-architecture.md`, a narrow native port is the
right shape for BLE/Wi-Fi/route binding, but it requires the hardware spike to
establish the real contract first; adding a package now would encode unverified
routing/background assumptions and increase build/signing/supply-chain risk.

The dependency/native-footprint decision is recorded in
`docs/architecture/spike-dependency-decisions.md`.

## Exact commands

Run from the repository root. `npm ci` restores the exact lockfile.

| Check                 | Command                                            |
| --------------------- | -------------------------------------------------- |
| Focused harness tests | `npx jest __tests__/spike --ci`                    |
| Full test suite       | `npm run test:ci`                                  |
| Format check          | `npm run format:check`                             |
| Lint                  | `npm run lint`                                     |
| Typecheck             | `npm run typecheck`                                |
| Secret check          | `npm run secrets:check`                            |
| Dependency audit      | `npm run deps:audit`                               |
| Whitespace/diff check | `git diff --check`                                 |
| Stamp build identity  | `npm run spike:stamp`                              |
| Android debug build   | `npm run android:build` (needs Android SDK/JDK 17) |
| iOS debug build       | `npm run ios:build` (needs macOS/Xcode 16.1+)      |

## Known unknowns and limitations

- No physical camera, phone, or platform run has occurred; no capability is
  `HARDWARE-VERIFIED`.
- The legal boundary for using community-observed protocol behavior is
  unresolved. Several candidate protocol sources have no established licence
  (`docs/research/ricoh-protocol-feasibility.md`, `docs/research/capability-matrix.md`);
  per `docs/policies/source-and-licensing.md` this is a human/legal review item,
  and this planning work makes no legal conclusion. No source code, definitions,
  firmware, or extracted material was copied.
- Automatic BLE-to-Wi-Fi handoff remains `UNKNOWN`; it is deliberately not
  implemented and cannot be inferred from a manual fallback.
- No native BLE, Wi-Fi association, or route-bound HTTP port exists yet. BLE and
  manual-Wi-Fi operations therefore report `ACTION_REQUIRED`.
- Android API 36/37 local-network protection effects on direct camera IPs are
  `UNKNOWN`.
- Android SDK and iOS/Xcode are unavailable in the Windows environment, so
  neither native build has been produced here.
- The runtime global injection point assumes a native/build step populates
  `__RICOH_SPIKE_BUILD_IDENTITY__`; on a platform that cannot, the stamped
  `buildInfo.json` path must be used.
- Persistence, sync, transfer, Looks/Setups, live view, shutter, firmware, and
  broad media enumeration are explicitly out of scope.
