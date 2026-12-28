# ADR-008: Keep the provisional camera adapter specification-only

## Status

Accepted for specification; implementation and source reuse remain gated.

## Date

2026-09-19

## Context

The community-source audit found useful partial implementations but no complete
cross-model protocol contract. It also found conflicting automatic BLE-to-Wi-Fi
behavior, divergent media routes/pagination, unknown authentication, no
verifiable HDF/GR IV parity, and several repositories without a licence or with
APK/third-party provenance concerns.

The user requested a workaround before physical hardware is available. The
project can define a narrow experiment without pretending that community code or
observations are validated support. It cannot safely copy source, choose a
native transport, or ship a camera adapter before human/legal and hardware
review.

## Decision

Record a **spec-only experimental adapter boundary** in
`docs/architecture/provisional-adapter-spec.md`.

The future experiment, if separately approved and implemented, must be:

- opt-in and disabled by default, with a compile-time/installation kill switch
  that prevents all camera requests; runtime controls may only further restrict
  the experiment;
- manual-local-Wi-Fi-first; automatic BLE handoff remains `UNKNOWN`/`PARTIAL`;
- read-only and limited to one route-bound reachability/status observation, one
  bounded media-page observation, and at most one explicitly non-sensitive
  metadata-only observation (no image or thumbnail bytes);
- isolated from the production CameraAdapter, mock track, and diagnostic root;
- implemented from an independently authored interface after human/legal review,
  without copying or vendoring community code/definitions;
- fail-closed on credentials, images, EXIF/GPS, filenames, serials, MAC/BLE
  identifiers, SSIDs, precise addresses, raw URLs, headers, bodies, and payloads;
- reported as experimental with capability/evidence status remaining `UNKNOWN`
  or `PARTIAL` until the exact physical test result exists.

No endpoint path, BLE characteristic, model parameter, auth assumption, or
community response shape becomes a public contract through this ADR. No package,
native module, capability-matrix update, or hardware exception is authorized.

## Alternatives rejected

### Copy a working GitHub client until hardware appears

Rejected: licences/provenance are mixed, some sources are unlicensed or
APK-derived, implementations share lineage, and copying would turn uncertain
behavior into an unsupported project commitment.

### Build a broad provisional simulator/adapter

Rejected: it would multiply guessed endpoint/media/auth/model assumptions and
could not establish support without hardware.

### Do nothing beyond the mock track

Safest for release claims, but the spec-only boundary provides a controlled place
to capture a future experiment without authorizing it.

## Consequences

- A future implementation task can be evaluated against an explicit stop line
  rather than copying a repository opportunistically.
- Community evidence remains useful as hypotheses and test vectors, while legal
  and hardware uncertainty stays visible.
- No current production feature, dependency, capability claim, or physical gate
  changes.
- Any implementation still requires a separate human/legal decision, task claim,
  dependency review, independent review, deterministic verification, and hardware
  evidence.
