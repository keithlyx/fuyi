---
id: RICOH-HW-001
title: Define the first physical-camera feasibility spike
milestone: SPECIFY
status: DONE
priority: P0
owner: hardware-test-planner
branch: null
worktree: D:\WebstormProjects\ricoh
owner_session: planning-kickoff
dependencies:
  - RICOH-RESEARCH-002
  - RICOH-RESEARCH-003
objective: Produce a safe, reproducible human-operated procedure for the smallest real Ricoh camera path needed to validate architecture-threatening BLE, Wi-Fi, local HTTP, media, and lifecycle assumptions. This task defines the procedure only; a later execution task requires a purpose-built app build and human operator.
acceptance_criteria:
  - Procedure includes the required hardware-test-planner fields and captures app/build, camera, firmware, phone, OS, preconditions, steps, expected/actual results, logs, pass criteria, and failure categories.
  - Initial path is bounded to discovery/pairing, wake or manual Wi-Fi fallback, local reachability, basic status, bounded media listing, and one controlled media operation.
  - Separate follow-up cases cover sleep, Wi-Fi loss, backgrounding, process termination, permission denial, retry/resume, and model/firmware expansion.
  - Procedure prohibits credentials, photographs, GPS, serials, MACs, SSIDs, and other unnecessary sensitive data in shared evidence.
  - Results distinguish capability status from evidence quality and never claim success without explicit operator evidence.
in_scope:
  - Human-operable feasibility procedures for one standard GR III/GR IIIx first, then HDF and GR IV variants.
  - Android and iOS test variants and sanitized evidence format.
  - Minimal protocol observations needed to update capability matrix, fixtures, architecture, and risks.
out_of_scope:
  - Operating hardware now.
  - Application implementation or protocol reverse engineering.
  - Claiming hardware verification without returned evidence.
  - Destructive camera reset, firmware modification, or credential collection.
authoritative_documents:
  - PROJECT_BRIEF.md
  - AGENTS.md
  - docs/policies/secrets.md
  - docs/policies/source-and-licensing.md
  - docs/research/README.md
  - docs/testing/README.md
  - tasks/completed/RICOH-RESEARCH-002.md
  - tasks/completed/RICOH-RESEARCH-003.md
risks:
  - No physical hardware result is available during planning.
  - Official and community protocol evidence conflicts at BLE-to-Wi-Fi handoff.
  - Camera/OS/firmware combinations may be unavailable and must remain unverified.
verification_requirements:
  - Write the procedure to docs/testing/physical-camera-feasibility-spike.md.
  - Do not mark any capability HARDWARE-VERIFIED; this task defines tests only.
  - Check the document against the hardware-test-planner return-field contract.
hardware_validation_requirement: NOT_REQUIRED
review_status: PASS
verification_status: PASS_PROCEDURE_FIELDS_CHECKED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

# Delegation note

The orchestrator claimed this task before delegation. The planner may write
only the designated testing document, not application source, task state, or
capability results. The orchestrator will review and integrate the procedure.
