---
id: RICOH-ADAPTER-LEGAL-REVIEW-001
title: Human/legal review of the experimental adapter proposal
milestone: VERIFY
status: BLOCKED
priority: P1
owner: human-legal-review
branch: null
worktree: null
owner_session: null
dependencies:
  - RICOH-ADAPTER-SPEC-001
  - RICOH-RESEARCH-004
objective: Decide whether the spec-only experimental manual-local-Wi-Fi adapter boundary and its source/provenance rules may be retained for a future separately authorized implementation task.
acceptance_criteria:
  - A human/legal reviewer examines the proposal, source/licence audit, provenance dispositions, clean-room rule, and reverse-engineering boundary.
  - The reviewer records whether any community source, extracted definition, protocol description, attribution, or dependency may be reused; silence is not approval.
  - The reviewer explicitly accepts, rejects, or requests changes to the spec-only boundary and identifies any required notices, restrictions, jurisdictional conditions, or counsel follow-up.
  - The decision does not itself authorize implementation, dependency selection, physical-camera operation, capability claims, signing, or publication.
in_scope:
  - `docs/architecture/provisional-adapter-spec.md`
  - `docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md`
  - `docs/research/community-source-audit-2026-09-19.md`
  - `docs/policies/source-and-licensing.md`
  - `docs/policies/dependency-governance.md`
  - `tasks/evidence/adapter-spec-review-cycle-1.md`
out_of_scope:
  - Legal advice or a legal conclusion from an automated agent.
  - Source copying, code implementation, endpoint selection, dependency installation, packet capture, credential use, or physical-camera testing.
authoritative_documents:
  - PROJECT_BRIEF.md
  - AGENTS.md
  - docs/research/community-source-audit-2026-09-19.md
  - docs/policies/source-and-licensing.md
  - docs/policies/dependency-governance.md
  - docs/architecture/provisional-adapter-spec.md
  - docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md
risks:
  - Repository licence text may not cover extracted protocol knowledge, embedded third-party material, or reverse-engineering use.
  - A permissive wrapper licence may be misread as permission to reuse definitions or APK-derived behavior.
  - The proposal could be mistaken for legal approval or a production contract if the decision is not recorded with scope and conditions.
verification_requirements:
  - Human/legal decision record naming the reviewer/authority, decision, scope, conditions, and follow-up; no agent-generated legal conclusion.
hardware_validation_requirement: NOT_REQUIRED
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-19
updated: 2026-09-19
---

The user selected “Send for legal review” after the spec-only package passed
independent review. This record is a human gate, not an implementation task.
No external legal submission channel is configured in this repository; the
review packet is recorded in `tasks/evidence/adapter-legal-review-request-2026-09-19.md`.
