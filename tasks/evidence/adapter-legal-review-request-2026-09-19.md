# Human/legal review request: experimental adapter proposal

**Task:** `RICOH-ADAPTER-LEGAL-REVIEW-001`
**Requested by:** orchestrator, following user selection “Send for legal review”
**Date:** 2026-09-19
**Status:** BLOCKED pending human/legal decision

## Review packet

Please review these documents together:

1. `docs/architecture/provisional-adapter-spec.md`
2. `docs/adr/ADR-008-spec-only-experimental-adapter-boundary.md`
3. `docs/research/community-source-audit-2026-09-19.md`
4. `docs/policies/source-and-licensing.md`
5. `docs/policies/dependency-governance.md`
6. `tasks/evidence/adapter-spec-review-cycle-1.md`

## Questions requiring a human/legal decision

1. May the project retain this spec-only manual-local-Wi-Fi experiment as a
   future clean-room implementation boundary?
2. May any candidate source, extracted protocol definition, response shape,
   APK-derived observation, or third-party dependency be reused? If yes, name
   the exact repository/version, licence scope, attribution/notice obligations,
   and restrictions. If no or uncertain, mark it reference-only.
3. Are the proposed read-only observations, metadata-only limit, redaction rules,
   compile-time/installation kill switch, and prohibition on BLE writes/control
   operations sufficient for the intended jurisdiction and review authority?
4. What additional notices, counsel review, jurisdictional limits, or record
   retention requirements apply before a future implementation task?

## Explicit non-authorization

This request does not authorize code, dependencies, protocol endpoints, source
reuse, physical-camera operation, capability-matrix changes, signing, or
publication. The physical hardware gate for `RICOH-HW-EXEC-001` is unchanged.

## Decision record requirements

The eventual response must identify the reviewing authority, date, decision
(`APPROVE`, `APPROVE_WITH_CONDITIONS`, `REQUEST_CHANGES`, or `REJECT`), exact
scope, conditions, and follow-up task(s). An absent response is not approval.
