# Ricoh GR Companion implementation roadmap

**Status:** Product-owner/architecture approval recorded; mock-only lane and
community-source audit complete; spec-only adapter boundary is complete pending
human/legal review
**Date:** 2026-09-19

This plan is dependency-ordered. The physical-camera and production lanes remain
blocked until their required hardware evidence is complete. A separate,
protocol-agnostic synthetic lane is now planned because the product owner
approved mock-only progress without hardware. The synthetic lane does not
unblock production contracts, native transport, capability claims, or the
physical-camera task.

## Dependency graph

```text
human approval
      |
      v
RICOH-FOUNDATION-001 (RN version, dependency and CI baseline)
      |
      v
RICOH-SPIKE-001 (minimal diagnostic feasibility harness)
      |
      v
RICOH-HW-EXEC-001 (human physical-camera evidence)
      |
      v
RICOH-CONTRACTS-001 (CameraAdapter + capabilities + mock contract)
      |\
      | +--> RICOH-PERSIST-001 (schema/migrations/identity)
      v
RICOH-CONNECT-001 (mock connection state vertical slice)
      |
      +--> RICOH-ANDROID-001 (Android BLE/Wi-Fi/native route)
      +--> RICOH-IOS-001 (iOS BLE/Wi-Fi/native route)
             |
             +--> RICOH-SYNC-001 (recent page/diff/gallery data)
                    [also depends on PERSIST]
                         |
                         v
                   RICOH-TRANSFER-001 (durable queue/integrity)
                         |
                         v
                   RICOH-ALPHA-UX-001 (Connect/Sync/My GR UX)
                         |
        +----------------+----------------+
        v                                 v
 RICOH-SHOOT-001 (Beta)          RICOH-HARDEN-001
        |                         (privacy/accessibility/perf)
        v                                 |
 RICOH-LOOKS-001 (1.0)                    v
        |                         RICOH-RELEASE-001
        v
RICOH-SETUPS-001 (1.x)
```

Parallel synthetic-only lane (does not join the production graph):

```text
RICOH-FOUNDATION-001
       |
       v
RICOH-MOCK-001 (generic contracts + safe deterministic scenarios)
       |
       v
RICOH-MOCK-CONNECT-001 (synthetic connection/recovery state slice)
```

`RICOH-HW-001` is the already-defined procedure. After approval,
`RICOH-SPIKE-001` produces the minimal build required by that procedure and
`RICOH-HW-EXEC-001` is the human-operated physical run that gates transport and
capability decisions. Model/firmware rows that remain unknown are not silently
pulled into implementation scope.

The mock-only lane is an engineering rehearsal only. Its fixtures and results
must not update `docs/research/capability-matrix.md`, become hardware evidence,
or be imported into production transport without a later hardware-backed review.

## Research follow-up

`RICOH-RESEARCH-004` audits the named community implementations and licence
provenance without copying code. Its integrated findings are in
`docs/research/community-source-audit-2026-09-19.md`; the audit does not move
the hardware gate or make a provisional adapter dependency-ready.

Spec-only follow-up:

`RICOH-ADAPTER-SPEC-001` records the narrowest experimental manual-local-Wi-Fi
boundary in `docs/architecture/provisional-adapter-spec.md` and
`docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md`. This is a
documentation-only lane. It does not join the production graph, authorize an
implementation/dependency, change the capability matrix, or satisfy
`RICOH-HW-EXEC-001`; independent and human/legal review are required.

## Ordered epics and exit criteria

| Epic/task                       | Objective and user value                                                       | Depends on                                 | Exit evidence                                                                |
| ------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------- |
| EPIC 0 / `RICOH-FOUNDATION-001` | Establish RN/TS project, quality commands, dependency records, and CI baseline | Human approval                             | Reproducible dev/test/build baseline and dependency decisions                |
| EPIC 1 / `RICOH-HW-001`         | Define the smallest real-camera procedure and evidence contract                | Research 002/003                           | Reviewed, sanitized procedure; no hardware claim                             |
| EPIC 1a / `RICOH-SPIKE-001`     | Build the minimal diagnostic harness required by the procedure                 | Foundation + HW-001                        | Immutable diagnostic build and harness tests                                 |
| EPIC 1b / `RICOH-HW-EXEC-001`   | Execute the physical-camera feasibility path                                   | SPIKE + HW-001; human operator             | Sanitized hardware results or explicit unknowns; updated matrix/risks        |
| MOCK 1 / `RICOH-MOCK-001`        | Define generic synthetic observations and safe deterministic scenarios          | Foundation + mock-only spec                | Contract/fixture tests; no protocol or capability claim                      |
| MOCK 2 / `RICOH-MOCK-CONNECT-001` | Exercise synthetic connection/recovery states                                   | RICOH-MOCK-001                             | Bounded state tests; explicit synthetic output                               |
| EPIC 2 / `RICOH-CONTRACTS-001`  | Define camera contracts, capabilities, normalized errors, and mock             | Foundation + HW-EXEC                       | Unit contract tests and safe fixtures; no UI protocol leakage                |
| EPIC 3 / `RICOH-CONNECT-001`    | Make connection/recovery state observable with a mock                          | Contracts                                  | State-machine tests and accessible simplified states                         |
| EPIC 4 / `RICOH-ANDROID-001`    | Implement Android BLE/Wi-Fi route-bound native path                            | Contracts + Connect + HW-EXEC + foundation | Android device evidence across declared APIs; no default-route false success |
| EPIC 5 / `RICOH-IOS-001`        | Implement iOS BLE/hotspot/local-network native path                            | Contracts + Connect + HW-EXEC + foundation | iOS device evidence; association separated from reachability                 |
| EPIC 6 / `RICOH-PERSIST-001`    | Add versioned local schema and conservative media identity                     | Contracts + foundation                     | Migration/restart/identity tests and dependency record                       |
| EPIC 7 / `RICOH-SYNC-001`       | Deliver bounded recent browsing and new-item diff                              | Persist + Android + iOS                    | Large-library fixtures, uncertain identity UI, pagination tests              |
| EPIC 8 / `RICOH-TRANSFER-001`   | Deliver durable queue, retries, partial integrity, restart recovery            | Persist + sync + native streaming          | Atomic completion, interruption tests, hardware transfer evidence            |
| EPIC 9 / `RICOH-ALPHA-UX-001`   | Deliver Connect/Sync/My GR Alpha journeys                                      | Connect + sync + transfer                  | UI/accessibility state matrix and dogfood acceptance                         |
| EPIC 10 / `RICOH-SHOOT-001`     | Add capability-gated shutter, then live view only if proven                    | Alpha + contracts + model evidence         | Per-model hardware results and recovery tests                                |
| EPIC 11 / `RICOH-LOOKS-001`     | Add model-aware reusable Image Control Looks                                   | Shoot + contracts + parameter evidence     | Verified field mapping, versioning, partial support UX                       |
| EPIC 12 / `RICOH-SETUPS-001`    | Add broader partial shooting configurations                                    | Looks + Shoot + setting evidence           | Manual-change guidance and no invented controls                              |
| EPIC 13 / `RICOH-HARDEN-001`    | Privacy, security, accessibility, performance, observability                   | Alpha/Beta features                        | Redaction/audit/accessibility/perf evidence                                  |
| EPIC 14 / `RICOH-RELEASE-001`   | Prepare internal/beta/store release and rollback                               | Harden + declared hardware support         | Human-approved signing/store/release package                                 |

## Parallelization rules

- Android and iOS native ports may proceed in parallel only after the shared
  contracts and worktree ownership are fixed.
- UI state components may proceed beside persistence only when they consume a
  stable contract/mock and do not invent protocol behavior.
- Looks/Setups cannot proceed in parallel with unresolved capability research
  by defining guessed fields.
- Hardware operations, credentials, signing, legal review, and store
  publication remain human-gated.

## Checkpoints

1. **Planning approval:** product owner accepts PRD, architecture, scope,
   capability matrix, risks, and feasibility procedure. **Complete 2026-09-19.**
2. **Foundation checkpoint:** deterministic tests/build/lint and dependency
   review pass for the minimal harness baseline.
3. **Feasibility checkpoint:** hardware evidence or explicit unknowns update
   the matrix before production contract/native dependency selection. The
   mock-only checkpoint may proceed in parallel, but cannot satisfy this
   hardware checkpoint.
4. **Alpha checkpoint:** returning connection → new count → Import New survives
   interruption and passes privacy/accessibility review.
5. **Beta checkpoint:** shutter/transfer claims are model/firmware/platform
   hardware-backed.
6. **Release checkpoint:** human approves stores and publication.

## Open planning decisions

- Exact React Native/Expo and SQLite/native package choices.
- Minimum Android/iOS versions and device matrix.
- Initial declared model/firmware support after RICOH-HW-EXEC-001.
- Background transfer promises supported by each OS.
- Final metric thresholds after baseline measurements.
