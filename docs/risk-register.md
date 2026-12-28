# Project risk register

**Status:** Open planning register, 2026-09-18

Likelihood and impact are qualitative planning values. `OPEN` means the risk is
not resolved; `PARTIAL` means bounded evidence exists but does not close it.

| ID    | Risk                                                                  | Likelihood | Impact | Evidence                                                                 | Mitigation / validation                                                                 | Owner                       | Status |
| ----- | --------------------------------------------------------------------- | ---------: | -----: | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | --------------------------- | ------ |
| R-001 | Ricoh protocol is proprietary/undocumented                            |       High |   High | Official apps work but no complete public BLE/HTTP contract              | Narrow physical spike; independent adapter; no broad simulator before evidence          | Protocol lead               | OPEN   |
| R-002 | BLE-to-Wi-Fi automatic handoff differs by firmware                    |       High |   High | Official guide conflicts with direct community observation               | Separate automatic/manual states; manual fallback; test exact firmware                  | Connection lead             | OPEN   |
| R-003 | HDF/GR IV local protocol parity is false                              |       High |   High | Official app support exists, independent local endpoints remain unknown  | Capability gates; separate hardware runs; no inherited support                          | Hardware lead               | OPEN   |
| R-004 | Android camera Wi-Fi route uses wrong/default network                 |       High |   High | Android selected-network and binding APIs are explicit platform concerns | Native bound transport; no-internet test; API/OEM matrix                                | Android lead                | OPEN   |
| R-005 | iOS hotspot/local-network association does not imply reachability     |       High |   High | Apple docs separate configuration/path/permission                        | Separate state machine phases; actual request test; no reachability claim from callback | iOS lead                    | OPEN   |
| R-006 | Background transfer is suspended/cancelled or cannot use camera Wi-Fi |       High |   High | Android/iOS background work is system-controlled; force-quit limitations | Foreground-first Alpha; durable queue; Beta only with hardware evidence                 | Transfer lead               | OPEN   |
| R-007 | Media identity causes duplicate or missed imports                     |       High |   High | Stable cross-model ID not established; filename unsafe                   | Composite identity/confidence; card replacement tests; uncertain UI                     | Sync lead                   | OPEN   |
| R-008 | RAW/JPEG grouping creates false logical photos                        |     Medium |   High | Matching semantics not established across firmware                       | Group only high-confidence relationships; retain ungrouped variants                     | Sync lead                   | OPEN   |
| R-009 | Large cards make listing/thumbnails too slow                          |     Medium |   High | Product requirement includes up to 20,000; protocol pagination unknown   | Recent-page first; bounded queries; performance fixtures and hardware timings           | Sync/UI lead                | OPEN   |
| R-010 | Native module/library maintenance diverges from React Native          |     Medium |   High | BLE/Wi-Fi/background are platform-sensitive; RN version evolves          | Narrow ports; Codegen contracts; dependency review; Android/iOS CI                      | Architecture lead           | OPEN   |
| R-011 | Looks/Setups write capability is limited or model-specific            |       High | Medium | GR IV Image Control is documented; GR III-family surface is not          | Read-only first; capability fields/manual changes; no invented parameters               | Feature lead                | OPEN   |
| R-012 | Reverse-engineering sources have incompatible/unclear licences        |     Medium |   High | Several public repos lack clear reuse licence                            | Behavioral understanding; record sources/licences; legal review before reuse            | Orchestrator/legal reviewer | OPEN   |
| R-013 | Insufficient access to target hardware/firmware combinations          |     Medium |   High | No project hardware evidence yet                                         | Test matrix; mark unavailable rows UNKNOWN; recruit beta hardware later                 | Hardware operator           | OPEN   |
| R-014 | Permissions or diagnostics violate privacy expectations               |     Medium |   High | Reviews mention broad photo/location friction; local data is sensitive   | Point-of-use permissions, redaction tests, no-account mode, human privacy review        | Privacy lead                | OPEN   |
| R-015 | Dependency supply-chain or native security issue                      |     Medium |   High | Future native packages affect signing/hardware surface                   | Written dependency records, licence/audit/secret scan, minimize packages                | Foundation lead             | OPEN   |
| R-016 | Health telemetry undermines local-first trust                         |     Medium | Medium | No vendor/consent design selected                                        | Telemetry off by default; local diagnostics first; separate privacy ADR                 | Operations lead             | OPEN   |
| R-017 | Product scope expands into multi-brand/cloud/editor work              |     Medium | Medium | Long-term pillars can outgrow Alpha                                      | Stage gates, explicit non-goals, human scope approval                                   | Product owner               | OPEN   |

## Review cadence

Update this register after the feasibility spike, every capability evidence
change, dependency selection, architecture review, and each major dogfood
milestone. A risk may be closed only with a linked evidence/document decision;
confidence or optimism alone is not closure.
