# ADR-006: Make diagnostics local, sanitized, and opt-in for health telemetry

## Status

Proposed — requires privacy/security review

## Context

Connection failures need actionable evidence, but photographs, credentials,
precise GPS, filenames, serials, MACs, and network secrets must not enter logs
or remote telemetry. A cloud service cannot be a prerequisite for core use.

## Decision

Capture structured local diagnostics containing app/build, OS/device model,
camera family/firmware, connection phases, timings, categorized failures,
transfer counts/throughput buckets, and capability observations. Generate a
shareable bundle only on explicit user action after redaction. Any external
health telemetry is optional, disabled by default until separately approved,
and contains aggregate categories rather than media or unique identifiers.

## Alternatives considered

- **Raw logs for support:** high privacy and security risk.
- **No diagnostics:** preserves privacy but makes reliability problems
  un-debuggable.
- **Mandatory vendor analytics:** conflicts with local-first principles and
  creates lock-in before a need is demonstrated.

## Consequences

- Redaction tests and human bundle review are release gates.
- Local diagnostic schema becomes a stable support interface.
- Metrics will initially establish baselines rather than enforce guessed
  thresholds.
- A future telemetry vendor needs a separate privacy/dependency ADR.

## Evidence

- `docs/architecture/privacy-security-architecture.md`
- `docs/product/prd.md`
- `docs/operations/diagnostics-and-observability.md`
