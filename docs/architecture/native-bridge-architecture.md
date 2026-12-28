# Native bridge architecture

**Status:** Proposed; no native code or dependency selected

## Boundary rule

React Native owns presentation and domain orchestration. Native Kotlin and
Swift modules own platform operations that are lifecycle-, permission-, or
network-route-sensitive. Bridges expose stable typed, capability-focused
contracts rather than platform implementation details.

## Proposed native ports

| Port                     | Android responsibility                                                                                                 | iOS responsibility                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `BlePort`                | Scan, connect, bond/pair observation, GATT operations, permission/state callbacks, process restoration where supported | `CBCentralManager`, authorization, state restoration, peripheral operations, background mode callbacks |
| `CameraNetworkPort`      | `WifiNetworkSpecifier`/network callback, selected `Network`, per-request socket factory/binding, route loss            | `NEHotspotConfiguration`, Network framework path/interface observation, local-network authorization    |
| `CameraHttpPort`         | Route-bound HTTP/cleartext exception scoped to camera path, streaming response to app-private file                     | Local HTTP connection/streaming with path state and cancellation                                       |
| `BackgroundTransferPort` | Foreground/UIDT/WorkManager integration only where user/system policy permits                                          | Background `URLSession`/task integration only where camera-local behavior is verified                  |
| `PhotoLibraryPort`       | Photo Picker/media URI and save APIs with least privilege                                                              | PHPicker/add-only/full PhotoKit APIs according to operation                                            |
| `PermissionPort`         | Version/API-level permission state and explanations                                                                    | Authorization status and settings recovery                                                             |

The product layer does not call Android `ConnectivityManager`, iOS
`NEHotspotConfiguration`, or raw BLE APIs directly.

## Contract properties

Each native port must:

- expose typed request/response/error values through Codegen/Turbo Module or
  the selected current React Native bridge mechanism;
- emit lifecycle events with monotonic operation IDs;
- support cancellation and timeout without leaking native handles;
- redact network/BLE identifiers before crossing into diagnostics;
- distinguish permission, association, route, reachability, and process state;
- be mockable without Android/iOS runtime;
- document OS/API availability and fallback behavior.

## Network binding requirement

On Android, a camera-local network may have no internet and may not be the
default route. The native HTTP port must bind each request/stream to the
selected network rather than rely on a global default client. It must surface
route loss so the domain coordinator can invalidate `READY` and recover.

On iOS, successful hotspot configuration is not proof of an active route or
camera reachability. The native port must report actual path/reachability
observations separately.

## Background boundary

Native background APIs may be used only for an operation whose contract is
durable and cancelable. A native callback cannot directly mark a transfer
complete; it returns an observed event to the queue, which validates length/
integrity and commits persistence atomically.

Force-quit/process termination is treated as a normal reconciliation case, not
as a promise that the OS will finish a transfer.

## Dependency decision gate

Before selecting a third-party BLE, Wi-Fi, background, photo, or database
library, record official compatibility, maintenance, licence, issue activity,
New Architecture support, native footprint, alternatives, and removal cost.
The feasibility spike may justify a small owned native port instead of a broad
library abstraction.
