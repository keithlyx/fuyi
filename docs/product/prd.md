# Product requirements document: Ricoh GR Companion

**Status:** Proposed for product-owner review
**Date:** 2026-09-18
**Product brief:** `PROJECT_BRIEF.md`

## 1. Product objective

Create a local-first Android/iOS companion that makes the ordinary Ricoh GR
workflow dependable: recognize a known camera, connect or explain recovery,
show what is new, import without duplicate work, and expose only the camera
operations supported by the exact model and firmware.

The product wins by reducing troubleshooting and uncertainty, not by shipping
the largest feature list.

## 2. Users and jobs to be done

### Friction-averse GR owner

Uses a GR while travelling or day-to-day and wants to return to a phone, see
new photographs, and import them without re-pairing or learning networking.

### Looks/recipe experimenter

Wants camera-aware reusable Image Control configurations and honest guidance
when a Look cannot be read or written for the connected model.

### High-volume workflow user

Wants recent/bulk browsing, RAW/JPEG handling, durable queue progress, retry,
restart recovery, and useful diagnostics without uploading photographs.

The first usable release prioritizes the first persona and the reliable parts
of the third; Looks and advanced setup work follows evidence rather than
driving Alpha.

## 3. Product principles

1. Reliability before feature count.
2. Hide BLE/GATT/Wi-Fi complexity behind simple states.
3. Work without an account and keep photographs on-device by default.
4. Request minimum permissions at point of use.
5. Treat interruptions and recovery as normal flows.
6. Report capability and evidence honestly for model + firmware + platform.
7. Preserve photographer focus: fast, understated, accessible, actionable.

## 4. Product pillars and requirements

### CONNECT

- Discover a new or previously paired target camera through the supported
  platform path.
- Represent discovery, BLE, wake, Wi-Fi association, local reachability,
  recovery, permission, and action-required states.
- Reconnect a known camera where OS and hardware permit.
- Explain a manual Wi-Fi action when automatic handoff is unavailable or fails.
- Provide local diagnostics with sanitized phase, timing, and error category.

### SYNC

- Show useful recent media without requiring a full-card thumbnail scan.
- Maintain a persistent remote-media index and local asset mapping.
- Detect new items conservatively and make uncertainty visible.
- Let the user choose `Import New` and queue a batch durably.
- Continue completed items when one item fails.
- Retry/reconcile after camera sleep, Wi-Fi loss, backgrounding, process kill,
  and relaunch where the OS/protocol permits.
- Group RAW/JPEG variants only when safe; never hide false matches.

### SHOOT

- Beta/1.0 begins with a reliable remote shutter only where hardware and
  capability evidence supports it.
- Live view, exposure, focus, and other controls are gated per capability and
  cannot block Alpha sync work.

### LOOKS

- Later provide reusable Ricoh Image Control configurations with versioned,
  model-aware fields.
- Do not invent parameters/ranges or claim write support from EXIF alone.
- Future operations may include create/edit/duplicate/version/import/export and
  camera read/write only where supported.

### SETUPS

- Later provide broader shooting configurations distinct from Looks.
- Each field reports automatic support, unsupported/manual action, or unknown.
- A partial Setup remains useful; the user sees exactly what must be changed.

### MY GR

- Show model, firmware, battery, storage, connection state, capabilities, last
  connection, and relevant local sync information.
- Retain only identifiers needed for reliable local behavior.

## 5. Core journeys

The normative journeys are in `docs/product/user-journeys.md`.

## 6. Alpha requirements

Alpha is complete only when the following are available for at least the
hardware/OS combinations explicitly supported by the feasibility evidence:

- previously paired-camera discovery/connection and recovery;
- My GR basics;
- recent-media browsing;
- stateful new-media detection;
- Import New with durable queue/retry semantics;
- actionable local diagnostics;
- no-account, on-device operation;
- empty, loading, denied-permission, offline, asleep, unsupported, partial,
  and large-library states;
- unit/integration/UI tests for capability resolution, state transitions,
  media identity, sync diff, queue integrity, and migration behavior.

Alpha does not promise all target models. A model/firmware row remains out of
scope when its capability evidence is `UNKNOWN`.

## 7. Beta and 1.0 requirements

### Beta candidate scope

- OS-permitted foreground/background/resumable transfer with explicit limits;
- conservative RAW/JPEG grouping;
- reliable remote shutter;
- basic live view only where research and hardware support it;
- geotagging only with a privacy and permission justification;
- accessibility review before feature breadth expands.

### 1.0 candidate scope

- production-grade connection/sync reliability across the declared support
  matrix;
- polished supported remote controls;
- Looks with verified model-aware mappings;
- privacy/security hardening, diagnostics export, accessibility, performance,
  and store readiness;
- documented support and recovery behavior.

Setups, community discovery, cloud, and broader camera support remain 1.x
unless evidence and dependency analysis justify earlier inclusion.

## 8. Non-functional requirements

### Reliability and recovery

- No false `Connected`, `Imported`, or `Complete` state without the required
  fresh/atomic observation.
- One failed transfer does not lose completed work.
- Partial files never appear as complete assets.
- App restart reconciles durable work and does not silently duplicate imports.

### Performance

- First recent page is bounded and independently renderable.
- Large-library scenarios cover 50, 500, 5,000, and 20,000 items.
- Thumbnail and metadata work is lazy and cancellable.
- Baselines are measured before setting final product targets.

### Privacy/security

- No account for core use; no photograph upload by default.
- No credentials, GPS, photographs, or unnecessary unique identifiers in
  telemetry or shared diagnostics.
- Permissions are requested at point of use with a purpose explanation.

### Accessibility

- Screen-reader labels, focus order, touch targets, dynamic text, contrast,
  reduced motion, and non-color-only error/progress states are acceptance
  criteria for each user-facing feature.

### Platform honesty

- Android/iOS differences appear in capability/permission state, not hidden
  exceptions or unhandled failures.
- Background work is described as OS-permitted/best effort until proven.

## 9. Product-health measurement

Instrument opt-in, privacy-preserving local/aggregate measurements for:

- launch-to-ready time;
- time to first recent-media display;
- initial connection success and reconnect success;
- transfer completion and recovery rate;
- queue partial-failure rate;
- large-library first-render responsiveness;
- crash-free sessions and categorized failures.

Do not set arbitrary final thresholds before the first hardware baseline. The
roadmap requires a measurement plan, redaction review, telemetry-off mode, and
human approval before any external vendor is selected.

## 10. Acceptance and release gate

The product-owner approval gate covers this PRD, architecture, capability
matrix, feasibility procedure, risk register, testing strategy, roadmap, and
ADRs. Substantial application source, dependencies, and physical-camera
operations remain blocked until approval and the relevant task is claimed by
the `/continue` workflow.

## 11. Open product questions

- Which exact Android/iOS minimum versions and devices can be supported after
  the first spike?
- Is GR IV included in Alpha, or only architecture-compatible research until
  evidence exists?
- Is a non-sensitive test media fixture available for transfer-integrity tests?
- Which local metrics may be opt-in shared during beta, if any?
- What is the product owner's acceptable trade-off between automatic Wi-Fi
  handoff convenience and a manual recovery path?
