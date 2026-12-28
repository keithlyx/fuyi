# RICOH-RESEARCH-004 Independent Review — Cycle 1

Date: 2026-09-19
Task: `RICOH-RESEARCH-004`
Research document: `docs/research/community-source-audit-2026-09-19.md`
Worktree: `D:\WebstormProjects\ricoh`
Branch: `feature/ricoh-spike-001`
Reviewed HEAD: `701e4721f3f0d151bbabb7672faee2b6c4d3393b`
Initial verdict: `PASS_WITH_REQUIRED_FIXES`
Final verdict: `PASS`
Blocking/high findings: 0
Review cycle: 1

## Required fix applied

The reviewer found one MEDIUM evidence-vocabulary issue: the audit described
Nielk74's third-party Linux/BlueZ observation as `HARDWARE-VERIFIED`, while the
project reserves that label for an explicit project operator result with exact
app/device identity. The audit now calls it a third-party direct-hardware
observation and classifies project evidence quality as `COMMUNITY-DOCUMENTED`
until independent reproduction.

## Acceptance review

- Seven named repositories have canonical URLs, pinned commits/retrieval date,
  licence/no-licence status, provenance notes, and reuse dispositions.
- MIT/BSD/Unlicense declarations are not treated as automatic clearance for
  extracted protocol facts or third-party material. No-licence/APK-derived
  sources remain reference-only or pending human/legal review.
- Source-verified facts, community/self-reported observations, inference, and
  UNKNOWN values are separated.
- Automatic handoff, media routes, pagination, authentication, firmware,
  HDF/GR IV parity, and independent-lineage conflicts are explicitly recorded.
- Nielk74's GR III 1.92/2.10 result and thomfang's GR IIIx 1.21 claim remain
  narrowly scoped and are not entered into the project capability matrix.
- The provisional adapter recommendation is specification-only, read-only,
  manual-Wi-Fi-first, experimental, feature-flagged, and still requires human
  legal review and physical evidence. It authorizes no implementation.
- The research contains no copied source code, definitions, firmware,
  credentials, private media, or precise identifiers.

## Lower-priority notes

- The audit notes an uncited external GR IV HDF mention as an unconfirmed claim,
  rather than treating it as verifiable HDF evidence.
- Copyright/notice holder names for the MIT/BSD candidates and the no-licence
  default-copyright boundary were added to the audit.
- The roadmap now indexes `RICOH-RESEARCH-004`; no production dependency graph
  was changed.

## Verification

- `npm run format:check`: PASS after the documentation fix.
- External source/licence checks: PASS for pinned repository URLs, commit
  existence, licence/no-licence dispositions, and conflict citations; no
  external repository code was executed.
- `git diff --check`: prior research review PASS; known CRLF warnings only.
- No application dependency, source, native, capability-matrix, or hardware
  evidence changed.

## Gate decision

The research task is ready to archive as `PASS_RESEARCH_INTEGRATED`. The audit
supports reference/clean-room planning only; it does not justify copying code,
selecting a production adapter, or moving the physical hardware gate.
