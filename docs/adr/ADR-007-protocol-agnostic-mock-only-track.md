# ADR-007: Permit a protocol-agnostic mock-only development track

## Status

Accepted for planning; detailed implementation specification remains a human
review gate.

## Date

2026-09-19

## Context

`RICOH-HW-EXEC-001` is blocked because no test-designated camera, exact
firmware, supported Android/iOS build environment, or reviewed/stamped physical
test build is available. The approved diagnostic harness and its deterministic
verification are complete, but its real transport remains intentionally absent.

The current dependency plan correctly prevents production camera contracts,
native transport, persistence identity decisions, and capability claims from
being built on unverified Ricoh behavior. Waiting at that gate is the safest
path for real camera support, but it leaves a useful class of engineering work
untested: generic error handling, recovery state transitions, and UI/domain
boundaries can be exercised with synthetic scenarios without asserting anything
about Ricoh cameras.

The product owner approved a mock-only re-plan on 2026-09-19 after confirming
that the required hardware information is not available.

## Decision

Create a parallel, explicitly synthetic development track for protocol-agnostic
contracts, deterministic failure scenarios, and recoverable connection-state
behavior. The track is specified in
`docs/architecture/mock-only-track-spec.md` and begins with
`RICOH-MOCK-001`.

The mock-only track must:

- use generic typed observations and normalized errors, not Ricoh endpoint names,
  packet shapes, copied community code, or guessed model parameters;
- label every result as synthetic and keep capability status/evidence quality at
  `UNKNOWN` for project support decisions;
- use only safe abstract values: state transitions, error categories, bounded
  counts, timing buckets, and redacted field shapes;
- remain isolated from the physical feasibility harness and future production
  transport until a later reviewed integration task;
- add no native module, protocol client, persistence dependency, or other package
  solely to make the mock convenient;
- never update the capability matrix, declare `HARDWARE-VERIFIED`, or unblock
  Android/iOS transport work.

The physical hardware gate remains authoritative and unchanged. A mock result
is not a substitute for `RICOH-HW-EXEC-001`.

## Alternatives considered

### Wait for hardware only

Safest for protocol work and still required for real support. Rejected as the
only engineering path because generic recovery and boundary behavior can be
tested without a camera.

### Use community protocol observations as a simulator

Rejected. Public observations are not a complete contract, licences are not
uniformly established, and simulating them would make guesses look validated.

### Build production contracts and native transports now

Rejected. This would bypass the explicit hardware/evidence dependency and could
freeze incorrect route, identity, media, or capability assumptions.

### Add a broad fake camera product

Rejected. A broad simulator would create UI and data-model commitments that the
physical spike is meant to challenge.

## Consequences

Positive:

- Connection/recovery semantics and error handling can be developed and tested
  while hardware is unavailable.
- The real transport seam remains replaceable because no mock protocol is
  promoted to a camera contract.
- Future UI work can consume honest synthetic states without showing protocol
  details to users.

Costs and limits:

- The mock cannot validate BLE, Wi-Fi association, route binding, local HTTP,
  firmware variance, media identity, or camera behavior.
- Synthetic tests must remain visibly and structurally separate from hardware
  evidence.
- Production contract/native tasks remain blocked until exact hardware evidence
  is returned.

## Exit and review rule

Every mock-only task requires deterministic tests and independent review. Before
any mock interface is reused by production code, the task must be re-scoped and
reviewed against hardware results; no import from the mock track silently becomes
the production camera adapter.
