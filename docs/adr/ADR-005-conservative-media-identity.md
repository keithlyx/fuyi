# ADR-005: Use conservative composite media identity and confidence

## Status

Proposed — requires protocol and hardware evidence

## Context

Filename-only identity fails under card replacement, rollover, duplicate names,
camera reset, and RAW/JPEG variants. The stable identifier exposed by Ricoh is
not yet established for every target model/firmware.

## Decision

Prefer a camera-provided stable media ID only after repeatability evidence. Until
then, use a scoped composite reference with remote path/reference, safe
metadata, capture time, size, format, and a local known-camera identity, plus
an explicit confidence and collision check. Uncertain matches remain visible
and are never silently treated as already imported.

Represent JPEG/DNG as a logical `PhotoGroup` only when a high-confidence
relationship is observed; otherwise preserve separate variants.

## Alternatives considered

- **Filename only:** easy but unsafe for card replacement and rollover.
- **Content hash only:** expensive, unavailable before transfer, and conflicts
  with local-first performance.
- **Always group same-time files:** creates false RAW/JPEG matches.

## Consequences

- The media index must model confidence and re-reconciliation.
- The UI needs `uncertain`/`checking` states instead of promising a count.
- Hardware fixtures must test repeated listing, card replacement, and variant
  pairing before schema is finalized.
- Telemetry never includes filenames or full remote paths.

## Evidence

- `docs/architecture/sync-and-media-architecture.md`
- `docs/research/capability-matrix.md`
- `docs/research/ricoh-protocol-feasibility.md`
