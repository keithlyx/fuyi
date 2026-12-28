---
id: RICOH-MOCK-001
title: Define protocol-agnostic synthetic contracts and scenarios
milestone: IMPLEMENT
status: DONE
priority: P1
owner: implementer
branch: feature/ricoh-spike-001
worktree: D:\WebstormProjects\ricoh
owner_session: mock-2026-09-19-review
dependencies:
  - RICOH-FOUNDATION-001
objective: Build the first bounded synthetic-only engineering slice for generic camera observations, normalized errors, and deterministic failure/recovery fixtures without encoding Ricoh protocol behavior or capability claims.
acceptance_criteria:
  - Generic typed observations separate discovery, pairing, association, route-bound reachability, status shape, bounded media metadata, and normalized errors without endpoint/model-specific fields.
  - Deterministic fixtures cover disconnected/discovery timeout, permission action, BLE-connected-but-unreachable, manual Wi-Fi versus route observation, sleep/retry, timeout, malformed data, cancellation, interruption, and bounded media counts.
  - Synthetic records retain only abstract states, categories, buckets, and field-name/type shapes; they contain no photographs, identifiers, credentials, precise network data, raw payloads, or copied protocol observations.
  - Capability status and evidence quality remain separate and `UNKNOWN`; no mock result updates the capability matrix or claims hardware support.
  - Focused tests, repository quality checks, independent review, and dependency/security checks pass without adding a dependency or native module.
in_scope:
  - Isolated `mock/` generic types and fixture registry.
  - Deterministic tests under `__tests__/mock/`.
  - Documentation required to keep the synthetic boundary explicit.
out_of_scope:
  - Real BLE/Wi-Fi/local HTTP, Ricoh endpoints or GATT values, native code, persistence, production CameraAdapter integration, UI integration, image/media bytes, capability-matrix updates, and physical-camera execution.
authoritative_documents:
  - docs/architecture/mock-only-track-spec.md
  - docs/adr/ADR-007-protocol-agnostic-mock-only-track.md
  - docs/architecture/overview.md
  - docs/architecture/connection-architecture.md
  - docs/architecture/spike-dependency-decisions.md
  - docs/testing/test-strategy.md
risks:
  - Synthetic shapes may accidentally become a hidden production protocol contract or make unsupported behavior look validated.
verification_requirements:
  - Focused mock tests, full deterministic checks, privacy/secrets scan, dependency audit, independent review, and scope inspection.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS
review_cycle: 0
created: 2026-09-19
updated: 2026-09-19
---

High-level mock-only re-planning and the detailed implementation specification
were approved by the product owner on 2026-09-19 because physical hardware is
unavailable. The implementation session added the isolated contracts, privacy
boundary, and scenario registry. Independent review and deterministic
verification passed; evidence is recorded in
`tasks/evidence/mock-review-cycle-1.md` and
`tasks/evidence/mock-verification-2026-09-19.md`. This task is a parallel
synthetic lane and does not unblock
`RICOH-HW-EXEC-001`,
`RICOH-CONTRACTS-001`, Android/iOS transport, or any capability claim.

No physical camera, platform transport, or capability result is claimed. The
optional coverage/configuration and documentation follow-ups are explicitly
non-gating and deferred to the next mock task if still useful.
