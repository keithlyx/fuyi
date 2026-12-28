# Mock-only re-plan approval

Date: 2026-09-19
Decision owner: product owner/user
Decision: Approve mock-only re-plan

## Trigger

The user confirmed that the required physical-camera inputs are not available:
test camera/firmware, test phone/OS, operator approval, and supported Android or
iOS build environment. The physical feasibility task therefore remains
human-gated and cannot be substituted with online information or invented
identities.

## Approved direction

Proceed with a separate protocol-agnostic synthetic lane while preserving the
real-camera evidence gate. The initial bounded task is `RICOH-MOCK-001`, followed
by `RICOH-MOCK-CONNECT-001` only after its dependency is reviewed and verified.

This approval does not authorize:

- Ricoh endpoint/GATT assumptions, copied community code, or a protocol
  simulator;
- production CameraAdapter/capability claims, native transport, persistence or
  sync implementation;
- changes to the capability matrix or `HARDWARE-VERIFIED` status;
- physical-camera operations, credentials, signing, publishing, or deployment.

## Durable records

- Decision: `docs/adr/ADR-007-protocol-agnostic-mock-only-track.md`
- Detailed specification: `docs/architecture/mock-only-track-spec.md`
- First task: `tasks/planned/RICOH-MOCK-001.md`
- Follow-up task: `tasks/planned/RICOH-MOCK-CONNECT-001.md`
- Updated dependency plan: `tasks/plan.md`

Detailed specification approval is still required before claiming or implementing
`RICOH-MOCK-001`.
