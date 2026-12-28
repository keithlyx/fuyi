# Spike dependency and native compatibility decisions

**Status:** Recorded for `RICOH-SPIKE-001`; provisional and reviewable
**Date:** 2026-09-19
**Scope:** The diagnostic feasibility harness only. This record follows
`docs/policies/dependency-governance.md` (purpose, health, license, security,
native footprint, alternatives, lock-in). It selects no production transport,
BLE, Wi-Fi, persistence, navigation, or camera-protocol dependency.

## 1. Decision summary

| Boundary                   | Decision                            | Rationale                                                                                                                            |
| -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| BLE discovery/pairing      | **No dependency; no native module** | The real GATT contract is not established. Operations return `ACTION_REQUIRED` rather than encode a guessed library shape.           |
| Wi-Fi association/routing  | **No dependency; no native module** | Android selected-`Network` binding and iOS configuration-versus-reachability behavior are hardware/version-sensitive and unverified. |
| Bound local HTTP transport | **No dependency; no protocol call** | Candidate endpoints are `COMMUNITY-DOCUMENTED` only and must not become a contract. The seam exists but performs no request.         |
| Persistence / state        | **No dependency**                   | The spike holds no durable state; per ADR-004 persistence is deferred.                                                               |
| Navigation                 | **No dependency**                   | The diagnostic root is a single placeholder screen, not product navigation.                                                          |
| Build identity             | **No dependency**                   | A dependency-free Node script plus a versioned JSON file; no package adds value here.                                                |
| Testing/formatting         | **Reuse foundation versions**       | Jest 29, Prettier 2.8.8, ESLint 8, TypeScript 6 already pinned by `RICOH-FOUNDATION-001`.                                            |

**Net change to `package.json` runtime dependencies: none.** The only additions
are a `spike:stamp` npm script and harness source/tests.

## 2. Why no native module was added

`docs/architecture/native-bridge-architecture.md` proposes narrow native ports
for BLE, network binding, and bound HTTP. Those ports are the right long-term
shape, but their contract depends on the physical spike's findings:

- Android `WifiNetworkSpecifier`/`Network` binding and iOS
  `NEHotspotConfiguration` behavior differ from the JS default-route assumptions
  the research warns about.
- An unverified native module would add Kotlin/Swift, Codegen/TurboModule, and
  signing/supply-chain surface before any hardware evidence justifies it.
- The procedure forbids treating community endpoint names as a contract, so a
  "real" transport cannot be written honestly yet.

The harness therefore exposes the **seam** (`DiagnosticTransport`) and reports
`ACTION_REQUIRED`, which is the honest state. A later task may implement the
seam in narrow native code once the procedure results exist.

## 3. Official platform sources relied on

These are cited in `spike/diagnostics/platform.ts`, not copied:

Android (`https://developer.android.com/...`):

- Bluetooth permissions:
  https://developer.android.com/develop/connectivity/bluetooth/bt-permissions
- Network operations:
  https://developer.android.com/develop/connectivity/network-ops/connecting
- Wi-Fi bootstrap:
  https://developer.android.com/develop/connectivity/wifi/wifi-bootstrap
- `android.net.Network`:
  https://developer.android.com/reference/android/net/Network
- Local-network permission:
  https://developer.android.com/privacy-and-security/local-network-permission
- Network Security Configuration:
  https://developer.android.com/privacy-and-security/security-config

Apple (`https://developer.apple.com/...`):

- Core Bluetooth: https://developer.apple.com/documentation/corebluetooth/
- Bluetooth usage description:
  https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothalwaysusagedescription
- Local Network usage description:
  https://developer.apple.com/documentation/bundleresources/information-property-list/nslocalnetworkusagedescription
- `NEHotspotConfigurationManager`:
  https://developer.apple.com/documentation/networkextension/nehotspotconfigurationmanager

Android documentation terms/licensing:
https://developer.android.com/license. Apple documentation is cited and
paraphrased, not copied. No platform source code was reused.

## 4. Alternatives considered

| Option                                        | Outcome                                                                                                                                   |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Install a community BLE library now           | Rejected: encodes an unverified GATT/permission shape; adds native build/signing/supply-chain risk before hardware evidence.              |
| Install a Wi-Fi/routing library now           | Rejected: cannot be assumed to preserve selected-`Network` binding or iOS configuration semantics; route false-success risk.              |
| Implement a first-party native port now       | Deferred: correct eventual shape, but the contract is exactly what the physical spike must establish first.                               |
| Add a JSON/identity dependency                | Rejected: a three-line Node script and `resolveJsonModule` (already enabled by the RN TypeScript config) are simpler and dependency-free. |
| Add an HTTP client (e.g. axios/fetch wrapper) | Rejected: still cannot bind to the camera route on Android reliably, and the procedure forbids an unverified protocol surface.            |

## 5. Security and supply-chain notes

- No new package means no new install scripts, transitive dependencies, or
  lockfile churn; `npm audit --audit-level=high` remains the check.
- `scripts/stamp-spike-build.mjs` is dependency-free, reads only local Git and
  `package.json`, and writes only `spike/diagnostics/buildInfo.json`.
- `spike/diagnostics/buildInfo.json` ships with `null` fields; identity must be
  stamped on the exact commit under test. The harness never invents a SHA.
- Diagnostic output is redacted and fail-closed audited; see
  `docs/testing/feasibility-harness.md`.
- No credentials, camera identifiers, or network addresses are stored.

## 6. Unknowns

- Whether narrow native BLE/route ports are required or whether a vetted library
  suffices is `UNKNOWN` until `RICOH-HW-EXEC-001` returns evidence.
- Android API 36/37 local-network protection effects on direct camera IPs are
  `UNKNOWN`.
- Whether the runtime global identity injection works on every platform is
  `UNKNOWN`; the stamped `buildInfo.json` path is the fallback.
- The legal boundary for reusing community-observed protocol behavior is
  unresolved, and some candidate protocol sources have no established licence.
  This is a human/legal review item under
  `docs/policies/source-and-licensing.md`; this record makes no legal conclusion.
- No package is selected for any production boundary by this record.
