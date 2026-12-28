# Project Brief: Ricoh GR Companion

## Mission

Build a modern, reliable, privacy-first companion for Ricoh GR cameras: the
phone-side extension of owning a GR, not another networking tool the
photographer has to troubleshoot. Reliability and recoverability take
priority over feature count.

## Product boundary

The initial product is a local-first Android and iOS application, preferably
React Native with TypeScript. It is not initially a social network,
multi-brand camera app, Lightroom replacement, photo editor, cloud photo
store, AI filter product, recipe-only app, or shutter-only remote.

Core use must work without an account. Photographs stay on the device unless
the user explicitly opts into a future cloud or community operation. No
advertising SDKs are planned.

## Camera scope

The primary launch family is Ricoh GR III, GR IIIx, GR III HDF, and GR IIIx
HDF. GR IV is a secondary target whose compatibility must be researched early
so the architecture does not exclude it. GR II may be researched but is not a
launch commitment. Support is capability- and firmware-evidence-driven; model
names or Bluetooth presence alone are not sufficient.

## Product pillars

- **Connect** — discovery, pairing, wake, BLE/Wi-Fi handoff, reachability,
  recovery, and diagnostics.
- **Sync** — recent-media browsing, persistent media history, new-item
  detection, durable transfer queues, retries, and RAW/JPEG grouping where
  safe.
- **Shoot** — reliable remote shutter first, then only verified live-view and
  camera controls.
- **Looks** — reusable Ricoh Image Control configurations, with model-aware
  support and no invented parameters.
- **Setups** — broader reusable shooting configurations with explicit partial
  support and manual-change guidance.
- **My GR** — model, firmware, battery, storage, capabilities, connection,
  and relevant local sync information.

These pillars describe the destination, not a requirement that every pillar
ship in the first usable release.

## Product principles

Hide BLE/GATT/Wi-Fi complexity behind simple states such as Connecting,
Connected, Recovering, and Action required. Treat camera sleep, Wi-Fi loss,
backgrounding, process termination, and partial transfers as normal operating
conditions. Request permissions at point of use, report capabilities
honestly, minimise retained identifiers, and keep diagnostics useful without
photographs, credentials, precise GPS, or unnecessary serial numbers.

## Proposed release shape

- **Alpha:** previously paired-camera discovery/connection and recovery; My GR
  basics; recent media; stateful new-media detection; import-new workflow;
  durable queue/retry semantics; actionable local diagnostics.
- **Beta:** OS-permitted background/resumable transfer; RAW/JPEG logical
  grouping; reliable remote shutter; basic live view only if research supports
  it; justified geotagging.
- **1.0:** production-ready connection/sync reliability, polished supported
  remote controls, Looks, accessibility, privacy/security hardening, and
  store readiness.
- **1.x:** Setups, advanced geotagging, community discovery, cloud operations,
  or broader camera support only after evidence and dependency review.

Research may reorder this sequence, but any change must be justified by
protocol evidence, hardware validation, or dependency analysis.

## Architecture direction

Keep UI, domain services, camera contracts, Ricoh protocol adapters, native
bridges, and transports separate. The application consumes a capability model
keyed by camera model, firmware, and where necessary platform; it must not
scatter model checks through UI code. Narrow Kotlin and Swift modules are
allowed where BLE, Wi-Fi routing, background transfer, photo-library access,
or other hardware-sensitive behavior is materially more reliable natively.

Use local-first, versioned persistence and a durable transfer queue. A mock
camera may replay safe fixtures and failure scenarios only after the real
protocol model is grounded. Protocol research must record sources, licences,
facts versus inference, confidence, and legal uncertainty; community code is
not copied unless its licence permits reuse.

## Required planning before substantial implementation

1. Research current competitors and user feedback rather than assuming the
   market hypotheses in the kickoff are still true.
2. Research Ricoh BLE, Wi-Fi, camera API, media metadata, firmware variance,
   and current Android/iOS restrictions using official sources where possible.
3. Define a capability matrix with separate capability status
   (`SUPPORTED`, `PARTIAL`, `UNSUPPORTED`, `UNKNOWN`) and evidence quality
   (`OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`,
   `HARDWARE-VERIFIED`, `INFERRED`, `UNKNOWN`).
4. Run a narrow physical-camera feasibility spike before deep implementation:
   discover → BLE connect → wake if applicable → join camera Wi-Fi → reach the
   local API → read basic status → list a small media page.
5. Produce and review the PRD, user journeys, architecture, ADRs, test and
   hardware strategy, risk register, staged roadmap, and dependency-ordered
   epics.

## Approval gate

This kickoff phase stops after research, specification, architecture,
feasibility planning, risk/roadmap work, and internal consistency review.
Human review is required before substantial application source,
dependencies, or physical-camera operations begin. Future execution uses the
repository `/continue` workflow with separate implementation, review,
deterministic verification, and hardware-evidence gates.
