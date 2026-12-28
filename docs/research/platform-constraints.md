# React Native, Android, and iOS platform constraints

**Status:** Preliminary official-documentation research, 2026-09-18
**Scope:** Constraints relevant to a React Native Ricoh BLE → camera Wi-Fi →
local HTTP → media-transfer application. No framework, state library, database,
BLE package, or Wi-Fi package is selected by this document.

## Executive decision input

React Native remains viable for the UI and domain/application orchestration.
The platform documentation supports narrow native modules for BLE, Wi-Fi
association/routing, lifecycle-sensitive transfer, and photo-library access.
JavaScript should not own raw GATT/socket lifecycles or assume that a network
with no internet is unusable. Background execution is opportunistic on both
platforms; durable state and recoverable operations are mandatory.

## React Native

| Fact                                                                                                                          | Evidence                                                                                                                         | Implication                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Current docs present React Native 0.87 and recommend a framework for new apps, while framework-free projects remain supported | `OFFICIAL`, https://reactnative.dev/docs/environment-setup                                                                       | Evaluate Expo/custom native integration after the feasibility spike; do not select by fashion.                |
| New Architecture is enabled by default from 0.76 and supports Turbo Native Modules/Codegen                                    | `OFFICIAL`, https://reactnative.dev/architecture/landing-page and https://reactnative.dev/docs/turbo-native-modules-introduction | Define typed TypeScript-facing native contracts and assess library compatibility before dependency selection. |
| Platform-specific files and native modules are supported                                                                      | `OFFICIAL`, https://reactnative.dev/docs/platform-specific-code                                                                  | Keep Android/iOS transport implementations behind stable capability-focused interfaces.                       |

The current React Native version is a planning input, not a locked dependency.
The project will record the selected version and compatibility evidence in a
future foundation task.

## Android constraints

| Area                     | Official constraint                                                                                                                                                                                      | Design consequence                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Bluetooth                | Android 12/API 31+ uses runtime `BLUETOOTH_SCAN` and `BLUETOOTH_CONNECT`; location treatment is conditional on whether scan results derive location                                                      | Version-aware permission model and point-of-use prompts.                                                      |
| Companion Device Manager | OS-mediated association is available from API 26 but does not itself create a connection or provide continuous scanning                                                                                  | Optional association aid, not a replacement for a camera transport.                                           |
| BLE background           | A live process can communicate in background; process death closes connections. PendingIntent scans, companion services, WorkManager, and connected-device foreground services have different trade-offs | Persist session state and treat process death as normal recovery.                                             |
| Camera Wi-Fi             | `WifiNetworkSpecifier`/`requestNetwork()` supports peer/local-only networks and reports availability asynchronously                                                                                      | Association, route selection, and camera reachability must be separate states.                                |
| Network routing          | `Network.getSocketFactory()`/bound sockets and process binding route traffic to a selected network; default HTTP may use the wrong route                                                                 | Native HTTP transport must bind camera requests to the selected `Network`, preferably per request.            |
| Wi-Fi permissions        | Nearby Wi-Fi and legacy location requirements vary by API; Wi-Fi Direct and local network behavior differ                                                                                                | Capability/permission matrix must include API level and OEM validation.                                       |
| Cleartext HTTP           | Cleartext defaults changed after API 27; API 28+ requires reviewed Network Security Configuration for HTTP                                                                                               | If the camera is HTTP-only, allow only the narrow camera route/domain/IP and document the security trade-off. |
| Local-network protection | Android 16/17 documentation introduces additional local-network protection behavior                                                                                                                      | Test direct camera-IP traffic on each supported target API before release; keep status UNKNOWN until then.    |
| Background transfers     | WorkManager is deferrable; user-initiated data transfer and connected-device foreground services have API/permission rules; background FGS starts are restricted                                         | Alpha queue is foreground-first. Beta background/resume is OS-permitted, not guaranteed.                      |
| Media access             | Photo Picker and selected-photo access reduce broad permissions; grants can change                                                                                                                       | Use least-privilege picker/library APIs and reconcile permissions on resume.                                  |

Official sources:

- Bluetooth permissions: https://developer.android.com/develop/connectivity/bluetooth/bt-permissions
- BLE background communication: https://developer.android.com/develop/connectivity/bluetooth/ble/background
- Companion pairing: https://developer.android.com/develop/connectivity/bluetooth/companion-device-pairing
- Wi-Fi bootstrap: https://developer.android.com/develop/connectivity/wifi/wifi-bootstrap
- Wi-Fi Direct: https://developer.android.com/develop/connectivity/wifi/wifi-direct
- Wi-Fi permissions: https://developer.android.com/develop/connectivity/wifi/wifi-permissions
- Network operations: https://developer.android.com/develop/connectivity/network-ops/connecting
- `Network`: https://developer.android.com/reference/android/net/Network
- Local-network permission: https://developer.android.com/privacy-and-security/local-network-permission
- Network Security Configuration: https://developer.android.com/privacy-and-security/security-config
- Background transfer choices: https://developer.android.com/develop/background-work/background-tasks/data-transfer-options
- User-initiated data transfer: https://developer.android.com/develop/background-work/background-tasks/uidt
- Photo Picker: https://developer.android.com/training/data-storage/shared/photopicker
- Selected Photos Access: https://developer.android.com/about/versions/14/changes/partial-photo-video-access

## iOS constraints

| Area                  | Official constraint                                                                                                                                                          | Design consequence                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Bluetooth             | `NSBluetoothAlwaysUsageDescription` is required for modern apps; central work waits for `poweredOn`                                                                          | Native central module exposes authorization and manager state explicitly.                                   |
| BLE restoration       | `CBCentralManagerOptionRestoreIdentifierKey` and restoration callbacks can restore connected/pending state                                                                   | Reconcile restored native state with durable domain state; never rely on JS memory alone.                   |
| BLE background        | `bluetooth-central` background mode exists but should be used sparingly and remains system-controlled                                                                        | Treat background reconnect as best-effort and hardware/OS validated.                                        |
| Local network         | `NSLocalNetworkUsageDescription` covers local access; Bonjour requires declared service types                                                                                | Request Local Network at point of use; do not assume Ricoh advertises Bonjour.                              |
| Wi-Fi association     | `NEHotspotConfigurationManager` prompts and applies configuration; success does not prove joined, routable, or camera-reachable state; `joinOnce` has lifecycle consequences | Model configuration, association, route, and reachability separately.                                       |
| Current Wi-Fi         | `NEHotspotNetwork.fetchCurrent()` needs entitlements/conditions and can return nil                                                                                           | SSID/BSSID cannot be the discovery contract or telemetry identity.                                          |
| Background time       | UIKit background time is limited; refresh/processing tasks are system scheduled; newer continued-processing APIs can terminate abruptly                                      | Every operation must be cancellable, durable, and recoverable.                                              |
| Background URLSession | Background sessions use a separate process and can survive system termination; force-quit cancels, connectivity and scheduling remain system-controlled                      | Evaluate for future transfers only after camera-local Wi-Fi testing; foreground queue remains the baseline. |
| Photos                | PHPicker and limited authorization support least-privilege access; full PhotoKit access needs usage descriptions                                                             | Prefer picker/add-only flows and ask only when importing/saving requires it.                                |

Official sources:

- Core Bluetooth: https://developer.apple.com/documentation/corebluetooth.md
- Central manager: https://developer.apple.com/documentation/corebluetooth/cbcentralmanager.md
- State restoration: https://developer.apple.com/documentation/corebluetooth/central-manager-state-restoration-options.md
- Background modes: https://developer.apple.com/documentation/xcode/configuring-background-execution-modes.md
- Bluetooth usage description: https://developer.apple.com/documentation/bundleresources/information-property-list/nsbluetoothalwaysusagedescription.md
- Local Network usage description: https://developer.apple.com/documentation/bundleresources/information-property-list/nslocalnetworkusagedescription.md
- Hotspot configuration: https://developer.apple.com/documentation/networkextension/nehotspotconfigurationmanager.md
- Current Wi-Fi: https://developer.apple.com/documentation/networkextension/nehotspotnetwork/fetchcurrent(completionhandler:).md
- Background strategies: https://developer.apple.com/documentation/backgroundtasks/choosing-background-strategies-for-your-app.md
- Background downloads: https://developer.apple.com/documentation/foundation/downloading-files-in-the-background.md
- Photos privacy/picker: https://developer.apple.com/documentation/photokit/delivering-an-enhanced-privacy-experience-in-your-photos-app.md

Apple documentation is copyrighted and is cited/paraphrased rather than copied.
Android documentation terms and licensing are recorded at
https://developer.android.com/license. No platform source code was reused.

## Permission matrix (preliminary)

| Permission/entitlement     | Android                                                                                   | iOS                                                               | Request point                                           | Works without it                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------- |
| Bluetooth scan/connect     | API/target-dependent runtime permissions                                                  | Bluetooth usage description/authorization                         | Add camera / Connect                                    | Offline UI, local history, diagnostics                               |
| Nearby Wi-Fi/local network | API/OS-dependent; route selection may prompt                                              | Local Network usage description; hotspot configuration may prompt | Join camera network                                     | Local history and non-camera features                                |
| Photos/media               | Photo Picker/selected access or API-specific media permission                             | PHPicker/add-only/full PhotoKit depending operation               | Import/save to library                                  | Camera-local status and app-private queue; exact export behavior TBD |
| Location                   | Only where platform/API and scan semantics require it or geotagging is explicitly enabled | Only if justified geotagging feature needs it                     | First geotag/scan operation                             | Core connection/sync where platform allows                           |
| Background execution       | FGS/UIDT/WorkManager rules and user/system limits                                         | Background mode/task/URLSession rules and force-quit behavior     | Only when user starts or enables a documented operation | Foreground connection and queue                                      |

This matrix is a planning baseline. Exact minimum OS versions, manifest keys,
entitlements, and store declarations remain future foundation/release tasks.

## Unresolved platform questions

- Which current React Native/Expo release best supports the required native
  module shape without hiding route binding or background behavior?
- Can camera-only Wi-Fi survive suspension and background transfer on each
  supported Android/iOS version?
- How do Android API 36/37 local-network protections affect direct camera IPs?
- What OS/OEM combinations preserve a selected Android `Network` during BLE to
  Wi-Fi handoff?
- Does Ricoh use Bonjour/mDNS, or must the app use a camera-provided address?
- Which background promises can be made honestly in Alpha/Beta?

No physical platform behavior is hardware-verified by this document.
