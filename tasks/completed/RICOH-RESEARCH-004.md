---
id: RICOH-RESEARCH-004
title: Audit community Ricoh implementations and source-reuse options
milestone: RESEARCH
status: DONE
priority: P1
owner: researcher
branch: null
worktree: null
owner_session: community-source-audit-2026-09-19-review
dependencies:
  - RICOH-RESEARCH-002
  - RICOH-RESEARCH-003
objective: Determine what similar public Ricoh implementations actually demonstrate, which sources permit reuse, and whether any provisional clean-room or licensed adapter path is safe before hardware evidence.
acceptance_criteria:
  - Candidate repositories are inspected individually for exact source URL, commit/tag/date, declared licence, copyright/notice requirements, model/firmware/platform scope, and protocol surface.
  - Facts from code/docs/tests are separated from inference; hardware evidence, official evidence, community observation, and unknowns are labelled independently.
  - Each candidate receives a reuse disposition: reference-only, clean-room reimplementation candidate, licence-reviewed reusable component candidate, or prohibited/pending legal review. No source code is copied.
  - Conflicting BLE-to-Wi-Fi, authentication, route-binding, media identity, and firmware claims are recorded rather than normalized into a contract.
  - The report states whether a bounded provisional adapter can be specified without hardware, what must remain feature-flagged/experimental, and what requires human/legal approval.
in_scope:
  - Public repositories already identified in `docs/research/ricoh-protocol-feasibility.md` and closely related forks/issues/docs.
  - `clyang/GRsync`, `mneumann/ricoh-gr-iii-tools`, `genya0407/grsync`, `dm-zharov/ricoh-gr-bluetooth-api`, CursedHardware research, Nielk74 research, and `thomfang/ricoh-gr-companion` at minimum.
  - Licence texts, notices, implementation boundaries, tests/fixtures, model/firmware notes, and evidence quality.
out_of_scope:
  - Copying, importing, vendoring, translating, or adapting source code/firmware/API definitions into this repository.
  - Implementing or installing a protocol adapter, native transport, dependency, simulator, or production feature.
  - Circumventing authentication/access controls, packet capture, private data, physical-camera operation, or hardware claims.
authoritative_documents:
  - PROJECT_BRIEF.md
  - AGENTS.md
  - docs/research/ricoh-protocol-feasibility.md
  - docs/research/capability-matrix.md
  - docs/policies/source-and-licensing.md
  - docs/policies/dependency-governance.md
  - docs/architecture/mock-only-track-spec.md
risks:
  - Repository licenses may be absent, ambiguous, incompatible, or not cover extracted protocol knowledge; significant legal questions require human review.
  - Community code may encode firmware-specific behavior or false-success assumptions.
  - Similar project names do not establish correctness, maintenance, or hardware coverage.
verification_requirements:
  - Return source URLs/references, licences, commit/tag/date, facts versus inference, confidence, reuse disposition, and exact unresolved/legal/hardware questions.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS_RESEARCH_INTEGRATED
review_cycle: 1
created: 2026-09-19
updated: 2026-09-19
---

The product owner requested a source audit after approving the mock-only track.
The audit may inform a later explicit adapter decision but cannot override the
physical evidence gate or source/licensing policy. Research output is integrated
in `docs/research/community-source-audit-2026-09-19.md`; review and integrated
evidence are recorded in `tasks/evidence/research-004-review-cycle-1.md`.
No source code was copied and no hardware result was claimed.
