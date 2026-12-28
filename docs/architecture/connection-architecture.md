# Connection architecture

**Status:** Proposed; exact transport behavior awaits physical feasibility

## User-facing model

The UI normally consumes one simplified state plus an actionable reason:

`Disconnected`, `Connecting`, `Connected`, `Recovering`, or `Action required`.

Diagnostics may expose the detailed phase, timings, and category. The UI must
not require a photographer to understand GATT, route binding, or HTTP.

## Detailed state machine

```text
DISCONNECTED
  -> DISCOVERING
  -> BLE_CONNECTING
  -> BLE_CONNECTED
  -> CAMERA_WAKING
  -> WIFI_REQUESTED
  -> WIFI_JOINING
  -> CAMERA_PROBING
  -> READY

Any active state -> RECOVERING -> one bounded retry or ACTION_REQUIRED
Any active state -> ERROR -> DISCONNECTED or ACTION_REQUIRED
READY -> RECOVERING on sleep, route loss, timeout, or stale session
```

Detailed states:

| State             | Entry trigger                                          | Exit/timeout                                               | User state                           | Recovery/logging                                |
| ----------------- | ------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------------ | ----------------------------------------------- |
| `DISCONNECTED`    | App start, explicit disconnect, terminal failure       | Discovery requested                                        | Disconnected                         | Clear session handles; retain safe history      |
| `DISCOVERING`     | Add/returning-camera scan                              | Candidate found or bounded scan timeout                    | Connecting                           | Candidate count, permission result, scan timing |
| `BLE_CONNECTING`  | Candidate selected                                     | Connected, OS error, or bounded timeout                    | Connecting                           | Redacted Bluetooth error category               |
| `BLE_CONNECTED`   | Native central confirms link                           | Wake/network request or link loss                          | Connecting                           | Never imply local HTTP reachability             |
| `CAMERA_WAKING`   | Adapter sends a verified/allowed wake action           | Camera response, sleep timeout, or unsupported observation | Connecting/Action required           | Model/firmware capability evidence              |
| `WIFI_REQUESTED`  | User or adapter requests camera network                | OS approval, denial, or timeout                            | Action required if user input needed | Permission and request outcome                  |
| `WIFI_JOINING`    | OS reports candidate network                           | Route available/unavailable                                | Connecting                           | Association is not reachability                 |
| `CAMERA_PROBING`  | Route-bound camera request starts                      | Valid response, timeout, or schema error                   | Connecting/Recovering                | Status class, timing bucket, route binding      |
| `READY`           | Fresh probe and required status are valid              | Sleep, loss, expiry, explicit disconnect                   | Connected                            | Last successful probe and capability snapshot   |
| `RECOVERING`      | Transient error, sleep, route loss, background resume  | Retry succeeds, action required, or terminal error         | Recovering                           | Attempt number, backoff, reason, next action    |
| `ACTION_REQUIRED` | Permission, manual Wi-Fi, or user camera action needed | User completes action or cancels                           | Action required                      | Exact safe instruction, no generic error        |
| `ERROR`           | Non-retryable or malformed response                    | User dismisses/restarts/disconnects                        | Action required                      | Sanitized category and support reference        |

`READY` is valid only after a fresh, actual reachability/probe observation;
BLE link or OS Wi-Fi association alone is insufficient.

## Preliminary timeout/retry policy

These are testable starting defaults, not final performance targets:

- Discovery: bounded scan with one user-visible retry.
- BLE connect: one bounded attempt, then one backoff retry.
- Wake: one attempt; do not loop on an unverified command.
- Wi-Fi request/join: respect OS prompt and callback; one bounded app retry,
  then manual/action-required guidance.
- Probe: short request timeout with one retry on a fresh route.
- Recovery: finite attempts with increasing backoff; stop on permission,
  explicit unsupported response, repeated route failure, or user cancellation.

Hardware results must tune durations and classify whether the camera or OS
caused each timeout. Infinite background reconnect loops are prohibited.

## Automatic versus manual Wi-Fi

The adapter exposes separate outcomes:

- `AUTO_HANDOFF_SUCCEEDED`
- `AUTO_HANDOFF_FAILED`
- `AUTO_HANDOFF_NOT_OFFERED`
- `MANUAL_WIFI_REQUIRED`
- `LOCAL_NETWORK_REACHABLE`
- `LOCAL_NETWORK_UNREACHABLE`

Manual camera Wi-Fi activation is a supported recovery path, not an exception.
The connection coordinator must not convert manual success into automatic
handoff support.

## Error taxonomy

Normalize raw platform/protocol failures into categories such as:

`PERMISSION`, `BLE_DISCOVERY`, `BLE_PAIRING`, `CAMERA_SLEEP`, `WIFI_ASSOCIATION`,
`NETWORK_ROUTE`, `LOCAL_REACHABILITY`, `CAMERA_SCHEMA`, `CAPABILITY_GATE`,
`TIMEOUT`, `USER_CANCELLED`, `PROCESS_INTERRUPTED`, `UNKNOWN`.

Each error includes `retryable`, `requiresUserAction`, `phase`, and a redacted
support code. Credentials, addresses, filenames, raw URLs, and payloads are
never included in diagnostics.

## Platform seams

The native boundary owns:

- BLE discovery/connection/restoration and permission state;
- Android selected-network routing and route-bound sockets;
- iOS hotspot configuration/local-network path observation;
- lifecycle callbacks and OS background handles.

The JavaScript/domain coordinator owns the state machine, retry policy,
capability evaluation, persistence updates, and user-facing action mapping.

## Acceptance gates for the future implementation

- Every transition has a deterministic unit test for success, timeout, retry,
  cancellation, and process restart reconciliation.
- A real hardware test proves route-bound local reachability separately from
  BLE pairing and Wi-Fi association.
- Sleep, network loss, denied permission, backgrounding, and process
  termination produce honest states and actionable recovery.
