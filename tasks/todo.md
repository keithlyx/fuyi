# Future execution task index

All entries below are blocked by unmet dependencies or human gates unless their
record states otherwise. They are not general implementation authorization.
The mock-only lane is separately bounded by ADR-007 and its specification.

## Planning and evidence

- [ ] `RICOH-HW-001` — procedure definition is complete; the physical execution
      remains a later human-gated task.
- [DONE] `RICOH-FOUNDATION-001` — React Native foundation, dependency/CI
  baseline, review, and deterministic evidence complete; Android/iOS build
  limitations are recorded.
- [DONE] `RICOH-SPIKE-001` — bounded diagnostic harness, remediation review,
  and deterministic verification complete; no hardware result claimed.
- [ ] `RICOH-HW-EXEC-001` — execute the procedure with a human hardware operator.

## Research and mock-only lanes

- [DONE] `RICOH-RESEARCH-004` — community implementation and licence audit
  integrated; no source copied and no hardware gate change.

## Spec-only experimental lane (does not authorize implementation)

- [DONE] `RICOH-ADAPTER-SPEC-001` — manual-local-Wi-Fi experimental boundary;
  independent review complete; human/legal review remains required before any
  implementation or source reuse.

## Human-gated follow-up

- [BLOCKED] `RICOH-ADAPTER-LEGAL-REVIEW-001` — human/legal decision on the
  spec-only proposal and any source/provenance reuse conditions.

## Mock-only lane (does not unblock hardware or production transport)

- [DONE] `RICOH-MOCK-001` — generic synthetic contracts and safe deterministic
  scenarios; no Ricoh protocol or capability claims.
- [DONE] `RICOH-MOCK-CONNECT-001` — synthetic connection/recovery state slice;
  no Ricoh protocol or capability claims.

## Alpha dependency order

- [ ] `RICOH-CONTRACTS-001` — camera contracts, capabilities, normalized errors,
      and mock scenarios.
- [ ] `RICOH-CONNECT-001` — mock connection state machine and recovery UX seam.
- [ ] `RICOH-ANDROID-001` — Android native BLE/Wi-Fi/route-bound transport.
- [ ] `RICOH-IOS-001` — iOS native BLE/hotspot/local-network transport.
- [ ] `RICOH-PERSIST-001` — local schema, migrations, and media identity.
- [ ] `RICOH-SYNC-001` — recent media, diff, pagination, and gallery data.
- [ ] `RICOH-TRANSFER-001` — durable queue, integrity, retry, and restart.
- [ ] `RICOH-ALPHA-UX-001` — Connect/Sync/My GR accessible user journeys.

## Beta/1.0/1.x

- [ ] `RICOH-SHOOT-001` — capability-gated remote shutter/live view.
- [ ] `RICOH-LOOKS-001` — verified, model-aware reusable Looks.
- [ ] `RICOH-SETUPS-001` — partial broader shooting configurations.
- [ ] `RICOH-HARDEN-001` — privacy/security/accessibility/performance/telemetry.
- [ ] `RICOH-RELEASE-001` — beta/store readiness, rollout, and rollback.

See `tasks/plan.md` and each structured record under `tasks/active/` or
`tasks/planned/` for
acceptance criteria, dependencies, scope, and verification requirements.
