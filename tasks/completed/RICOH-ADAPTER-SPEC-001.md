---
id: RICOH-ADAPTER-SPEC-001
title: Specify the experimental manual-Wi-Fi adapter boundary
milestone: SPECIFY
status: DONE
priority: P1
owner: orchestrator
branch: feature/ricoh-spike-001
worktree: D:\WebstormProjects\ricoh
owner_session: provisional-adapter-spec-2026-09-19
dependencies:
  - RICOH-RESEARCH-004
  - RICOH-SPIKE-001
  - RICOH-MOCK-001
  - RICOH-MOCK-CONNECT-001
objective: Define a spec-only, read-only, manual-local-Wi-Fi experimental adapter boundary informed by community evidence without copying source, selecting dependencies, changing production contracts, or claiming camera support.
acceptance_criteria:
  - The boundary is explicitly experimental, opt-in/kill-switchable, manual-Wi-Fi-first, read-only, and separate from production transport and the diagnostic/mock lanes.
  - Candidate community behavior is recorded as source evidence or inference with provenance/licence and never promoted to a public endpoint/model contract.
  - Allowed observations, prohibited operations, privacy/redaction rules, normalized outcomes, feature-flag behavior, and failure/unknown semantics are precise and testable for a future implementation task.
  - Any reuse path requires human/legal review, dependency governance, exact attribution obligations, and a clean-room decision; no source code or extracted definitions are copied.
  - The spec names exact hardware/build evidence required before capability or adapter claims can change and does not unblock `RICOH-HW-EXEC-001` or production tasks.
in_scope:
  - Documentation and ADR for the experimental adapter boundary.
  - Source/licence/evidence references from `RICOH-RESEARCH-004`.
  - Future-task acceptance criteria and explicit stop/kill-switch conditions.
out_of_scope:
  - Application/native source, protocol adapter, endpoint client, dependency, feature flag implementation, build, physical camera operation, credentials, capability-matrix update, signing, publication, or copied/community source.
authoritative_documents:
  - docs/research/community-source-audit-2026-09-19.md
  - docs/research/ricoh-protocol-feasibility.md
  - docs/testing/physical-camera-feasibility-spike.md
  - docs/testing/hardware-evidence-strategy.md
  - docs/policies/source-and-licensing.md
  - docs/policies/dependency-governance.md
  - docs/architecture/overview.md
  - docs/architecture/mock-only-track-spec.md
risks:
  - A provisional specification may be mistaken for an implementation contract or support commitment.
  - Community protocol facts may have unclear provenance, shared lineage, firmware variance, or legal restrictions.
  - Read-only local requests can still expose private camera metadata unless redaction and test-device rules are enforced.
verification_requirements:
  - Independent review of the spec/ADR, format/diff checks, and explicit legal/hardware gates; no application tests or hardware claim.
hardware_validation_requirement: REQUIRED_LATER
review_status: PASS
verification_status: PASS
review_cycle: 1
created: 2026-09-19
updated: 2026-09-19
---

The user asked to proceed after the community-source audit. This task records
only the safest workaround: a spec-only experimental boundary. It authorizes no
implementation or source reuse. Human/legal review and the physical evidence
gate remain required before any future adapter task can be claimed.
