---
id: RICOH-RESEARCH-003
title: Research React Native Android and iOS camera networking constraints
milestone: RESEARCH
status: DONE
priority: P0
owner: researcher
branch: null
worktree: null
owner_session: planning-kickoff
dependencies: []
objective: Establish current official platform constraints that shape a React Native Ricoh BLE, Wi-Fi, local HTTP, photo-library, and interruption-tolerant architecture.
acceptance_criteria:
  - Current official React Native guidance for native modules, architecture, framework choice, and platform-specific code is summarized without selecting dependencies prematurely.
  - Android BLE permissions, peer Wi-Fi association/network binding, no-internet behavior, background execution, foreground services, and media/photo access are mapped by relevant API levels.
  - iOS Bluetooth/local-network permissions, hotspot configuration, background BLE and transfer constraints, Photos access, and background task behavior are mapped from official Apple documentation.
  - Each constraint has a source URL, evidence classification, architecture implication, and hardware or human validation need.
  - Unknown or version-sensitive behavior remains UNKNOWN rather than being filled from memory.
in_scope:
  - Official React Native documentation.
  - Official Android developer documentation.
  - Official Apple developer documentation.
  - Constraints relevant to this product's BLE/Wi-Fi/local HTTP/media transfer and lifecycle requirements.
out_of_scope:
  - Choosing a final RN framework, state library, database, BLE package, or Wi-Fi package.
  - Implementing native modules or application source.
  - Relying on third-party tutorials as primary evidence.
risks:
  - Platform behavior and permission policy vary by OS/API release and device vendor.
  - Official documentation may describe APIs but not Ricoh-specific network behavior.
  - Background execution is scheduling- and user-policy-dependent rather than guaranteed.
verification_requirements:
  - Use official URLs and date/version qualifiers where available.
  - Label claims as OFFICIAL, SOURCE-VERIFIED, INFERRED, or UNKNOWN.
  - Return exact return contract and list required device validation.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS_RESEARCH_INTEGRATED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

# Delegation note

The orchestrator claimed this task before delegation. The worker must return
findings only and must not edit application source or shared planning
documents. The orchestrator will integrate accepted findings into the
architecture, permission matrix, test strategy, and roadmap.
