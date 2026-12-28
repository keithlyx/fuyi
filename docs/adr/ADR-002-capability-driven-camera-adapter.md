# ADR-002: Make camera support capability- and evidence-driven

## Status

Proposed — requires architecture review

## Context

Ricoh model and firmware support differs across GR III, GR IIIx, HDF variants,
and GR IV. Official application support does not prove independent protocol
support. Community evidence is useful but incomplete and sometimes
licence-uncertain. UI model-name checks would scatter assumptions and make
unsupported controls appear available.

## Decision

Define a stable `CameraAdapter` boundary and a `CapabilityResolver` keyed by
camera model, firmware, platform, OS/API level, transport, and evidence
observations. Each capability carries both a status
(`SUPPORTED`, `PARTIAL`, `UNSUPPORTED`, `UNKNOWN`) and evidence quality
(`OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`, `HARDWARE-VERIFIED`,
`INFERRED`, `UNKNOWN`). UI consumes capability records, not model conditionals.

Adapters may select model/firmware profiles internally, but unsupported or
unknown operations fail explicitly and safely.

## Alternatives considered

- **Model-name switches in screens:** simple initially, but duplicates protocol
  knowledge and cannot express firmware/platform evidence.
- **One universal Ricoh contract:** hides real differences and encourages
  invented parameters.
- **Bluetooth-presence detection:** proves neither API reachability nor feature
  support.

## Consequences

- More explicit data and test fixtures are required.
- New models can be added by profile/evidence work without rewriting UI.
- Capability records must be updated after hardware runs and reviewed before
  release claims.
- `UNKNOWN` is a first-class product state and must have usable UX.

## Evidence

- `docs/research/capability-matrix.md`
- `docs/research/ricoh-protocol-feasibility.md`
- Official GR WORLD: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/
