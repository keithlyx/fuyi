---
id: RICOH-RESEARCH-002
title: Research Ricoh protocol and camera feasibility constraints
milestone: RESEARCH
status: DONE
priority: P0
owner: researcher
branch: null
worktree: null
owner_session: planning-kickoff
dependencies: []
objective: Determine what can be independently supported for Ricoh GR III-family and GR IV communication, media, shooting, configuration, and firmware-aware capability modeling before implementation.
acceptance_criteria:
  - BLE, Wi-Fi handoff, local camera API, media listing/transfer, status, remote shooting, configuration, and metadata evidence are mapped separately.
  - GR III, GR IIIx, HDF variants, GR IV, and relevant firmware variance are called out without guessing unknown cells.
  - Official sources are preferred; community reverse-engineering is clearly labelled with source, licence, facts, inference, confidence, and legal uncertainty.
  - A smallest useful physical-camera feasibility path and architecture-threatening assumptions are identified.
  - No credentials, private photographs, serial numbers, or incompatible source code are collected or copied.
in_scope:
  - Public Ricoh manuals, support pages, SDK/API material, app documentation, and firmware notes.
  - Credible public protocol documentation and independently reproducible community observations.
  - BLE discovery/pairing/wake, Wi-Fi activation and routing, local endpoints, media identity, metadata, transfer, live view/shutter, and configuration evidence.
  - Implications for capability status/evidence quality, fixtures, adapters, and hardware tests.
out_of_scope:
  - Operating a physical camera or claiming hardware verification.
  - Implementing a protocol adapter, simulator, native bridge, or application source.
  - Circumventing authentication, firmware protections, or access controls.
authoritative_documents:
  - PROJECT_BRIEF.md
  - AGENTS.md
  - docs/policies/source-and-licensing.md
  - docs/policies/secrets.md
  - docs/research/README.md
risks:
  - Ricoh behavior may be proprietary, undocumented, firmware-dependent, or protected by platform restrictions.
  - Community sources may have incompatible licences or conflate observations with assumptions.
  - Public information may not establish support without physical hardware evidence.
verification_requirements:
  - Return source URLs/references, source licences where relevant, evidence classifications, confidence, and explicit UNKNOWN values.
  - Return the exact researcher output contract: QUESTION, FINDINGS, EVIDENCE, CONFIDENCE, IMPLICATION FOR PROJECT, UNRESOLVED QUESTIONS, HARDWARE OR HUMAN VALIDATION REQUIRED.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS_RESEARCH_INTEGRATED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

# Delegation note

The orchestrator claimed this task before delegation. The worker must return
research findings only; it must not edit application source or shared planning
documents. The orchestrator will integrate accepted findings into the
authoritative research, capability, architecture, and feasibility documents
after checking evidence.
