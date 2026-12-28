# Specification: Protocol-agnostic mock-only track

**Status:** Proposed for detailed implementation approval
**High-level direction:** Accepted by the product owner on 2026-09-19
**Related ADR:** `docs/adr/ADR-007-protocol-agnostic-mock-only-track.md`
**Hardware status:** No camera or phone evidence exists; this specification does
not change `RICOH-HW-EXEC-001`.

## Objective

Provide a small, deterministic engineering slice for practicing recoverable
connection behavior and boundary contracts while physical Ricoh hardware is
unavailable. The slice is synthetic test infrastructure, not a camera emulator
and not a source of product capability claims.

Success means engineers can replay safe connection/media/error scenarios through
typed generic boundaries, verify simplified states and bounded recovery, and
prove that no synthetic result is presented as Ricoh support.

## Assumptions made for this re-plan

1. The repository's existing React Native/TypeScript foundation remains the only
   runtime baseline.
2. No Ricoh endpoint, GATT characteristic, response field, model parameter, or
   community implementation may be promoted into the mock.
3. Synthetic fixtures may describe abstract phases, error categories, bounded
   counts, timing buckets, and field-name/type shapes only.
4. Real transport, capability support, media identity, durable persistence, and
   native lifecycle behavior remain unknown until hardware evidence.
5. The current spike UI and `spike/` diagnostics remain separate; this track
   does not replace or expand them.

## Capability map and build order

| Module id        | Responsibility                                                                                            | Depends on                         |
| ---------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `mock-contracts` | Generic typed observations, normalized errors, capability/evidence envelope                               | Foundation                         |
| `mock-scenarios` | Safe deterministic fixtures for success, sleep, timeout, permission, route, malformed, and restart cases  | `mock-contracts`                   |
| `mock-recovery`  | Bounded state transitions, cancellation, retry, and actionable simplified states over synthetic scenarios | `mock-contracts`, `mock-scenarios` |

Build order: `mock-contracts` → `mock-scenarios` → `mock-recovery`.

The first implementation task, `RICOH-MOCK-001`, covers the first two modules.
`RICOH-MOCK-CONNECT-001` is a later task for the third module. Neither task
unblocks production contracts, native transport, or the physical hardware task.

## Contract shape

The first task may define generic TypeScript types for:

- synthetic candidate/session observations;
- association versus route-bound reachability observations;
- camera status as redacted field names/types, not assumed Ricoh fields;
- bounded media-page metadata using count/size/timing buckets only;
- normalized errors with category, phase, retryability, user-action requirement,
  and safe support code;
- capability records with separate `capabilityStatus` and `evidenceQuality`.

Synthetic records must use `capabilityStatus: UNKNOWN` and
`evidenceQuality: UNKNOWN` unless a test explicitly describes a fixture state;
fixture state is never project support evidence.

## Scenario requirements

The fixture registry must cover, at minimum:

- disconnected and discovery timeout;
- permission denied and user action required;
- BLE-connected-but-not-reachable;
- manual Wi-Fi action required versus route-bound reachability observed;
- sleep/recovery and one bounded retry;
- timeout, malformed observation, cancellation, and process interruption;
- bounded status shape and media-page counts including zero, one-to-five, and
  over-bound cases.

No fixture may contain a photograph, thumbnail, EXIF/GPS value, filename, serial,
MAC/BLE address, SSID, precise IP, URL, raw payload, credential, or copied
protocol sample.

## Commands and verification

Run from the repository root:

```text
npx jest __tests__/mock --ci
npm run format:check
npm run lint
npm run typecheck
npm run test:ci
npm run secrets:check
npm run deps:audit
git diff --check
```

The task requires independent review. Android/iOS builds are not evidence for
this synthetic track and must not be represented as hardware validation.

## Project structure and boundaries

- `mock/` — isolated synthetic contracts and fixtures; no production imports.
- `__tests__/mock/` — deterministic behavior and privacy-boundary tests.
- `docs/architecture/` — this specification and the accepted ADR.
- `tasks/planned/` — dependency-ordered implementation records.

Always:

- keep synthetic mode explicit in names, records, and UI/test output;
- test failure and recovery paths before happy paths;
- keep capability status separate from evidence quality;
- retain only abstract, sanitized observations.

Ask first:

- adding a dependency or native module;
- changing the production contract task or task dependencies;
- wiring mock code into `App.tsx` or production domain/UI modules;
- changing the capability matrix, release scope, or hardware gate.

Never:

- call a Ricoh endpoint or BLE characteristic;
- use online/community observations as fixture payloads;
- claim camera compatibility, `SUPPORTED`, or `HARDWARE-VERIFIED` from a mock;
- store real identifiers, credentials, images, raw payloads, or precise network
  values.

## Success criteria

- Generic contracts compile without protocol-specific fields or endpoint names.
- All required scenarios replay deterministically and are covered by tests.
- Any synthetic result is visibly/structurally marked as synthetic and remains
  `UNKNOWN` for support/evidence decisions.
- Privacy/secrets checks find no prohibited fixture data.
- The physical hardware task remains blocked and unchanged in its evidence rules.

## Open questions

- Whether hardware will later validate or replace any generic contract shape.
- Which production persistence/native dependencies are justified after hardware
  and contract evidence; no decision is made here.
- Whether the mock recovery slice should ever be wired into a development-only
  screen; this requires a separate review and is not part of `RICOH-MOCK-001`.
