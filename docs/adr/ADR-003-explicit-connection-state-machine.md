# ADR-003: Use an explicit connection state machine with manual Wi-Fi recovery

## Status

Proposed — requires architecture and hardware review

## Context

The connection path spans BLE discovery/pairing, optional wake, OS Wi-Fi
association, selected-network routing, local HTTP reachability, camera sleep,
and interruption. Public evidence conflicts on automatic BLE-to-Wi-Fi handoff.
A single boolean `connected` cannot represent these states honestly.

## Decision

Use an explicit domain state machine with detailed phases from
`DISCONNECTED` through `READY`, plus `RECOVERING`, `ACTION_REQUIRED`, and
`ERROR`. Expose simplified states to normal UI and detailed sanitized phases to
diagnostics. Require a fresh local probe before `READY`.

Treat automatic BLE-to-Wi-Fi handoff and manual camera-Wi-Fi activation as
separate capabilities. Manual activation is a supported recovery path, not an
unexpected error.

## Alternatives considered

- **Boolean connected/disconnected:** cannot explain or recover multi-stage
  failures.
- **Expose raw protocol phases in UI:** burdens photographers with networking
  details and couples UX to implementation.
- **Infinite automatic retry:** drains battery, hides root causes, and creates
  poor lifecycle behavior.

## Consequences

- Transitions, timeout/retry policy, and native events require unit/integration
  tests.
- Diagnostics are more useful without collecting private media or credentials.
- Hardware testing must isolate BLE, association, route binding, and reachability.
- Initial timeout values remain tunable evidence-backed defaults.

## Evidence

- `docs/architecture/connection-architecture.md`
- `docs/testing/physical-camera-feasibility-spike.md`
- `docs/research/ricoh-protocol-feasibility.md`
