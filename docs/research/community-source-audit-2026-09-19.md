# Community Ricoh implementation source audit

**Task:** `RICOH-RESEARCH-004`
**Retrieved:** 2026-09-19
**Status:** Research integrated; independent review required
**Hardware status:** No project hardware result exists

## Question

Can public Ricoh implementations safely provide reusable code or a provisional
adapter path before physical hardware is available?

## Executive conclusion

Public projects are useful as reference material, but they do not form a single
protocol contract. The strongest hardware-derived observation is a negative
GR III result: Nielk74 reports that writing the WLAN network-type value was
rejected with GATT `0x80` on firmware 1.92 and 2.10 under tested conditions.
This conflicts with both official automatic-handoff language and community
definitions that describe the write as mandatory.

No candidate establishes HDF or GR IV local-protocol parity. The project should
not copy or vendor any candidate source before human legal/source review. A
spec-only, no-implementation provisional adapter may be described, but it must
remain experimental, read-only, manual-Wi-Fi-first, feature-flagged, and unable
to create support or hardware claims.

## Candidate audit

All entries were inspected at the pinned commit or recorded retrieval state.
Descriptions below are facts about the public sources, not project contracts.

| Candidate                                                                                             | Pinned/retrieved source                                                                                                     | Declared licence                | What it demonstrates                                                                                                                 | Reuse disposition                                                                                                                      |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| [`clyang/GRsync`](https://github.com/clyang/GRsync)                                                   | commit [`8e2a174`](https://github.com/clyang/GRsync/tree/8e2a17484e49f512f99e3fd6ffa493a4fd0685a3)                          | MIT                             | Small Python read/import surface, props/photos, model branches; no BLE/tests/firmware record                                         | `REFERENCE_ONLY`; code licence is permissive but code reuse is unnecessary and protocol facts remain community evidence                |
| [`mneumann/ricoh-gr-iii-tools`](https://github.com/mneumann/ricoh-gr-iii-tools)                       | commit [`79b8dde`](https://github.com/mneumann/ricoh-gr-iii-tools/tree/79b8ddea548413d8a9faf21a1c853f8a59881c8b)            | BSD-2-Clause                    | GR III HTTP/media pagination, size variants, live view, shoot surface; no tests/firmware record                                      | `CLEAN_ROOM_REIMPLEMENTATION_CANDIDATE`; retain notice/conditions if code were ever reused, but clean-room implementation is preferred |
| [`genya0407/grsync`](https://github.com/genya0407/grsync)                                             | commit [`ea3e557`](https://github.com/genya0407/grsync/tree/ea3e5572cadb169a122f60186630cb2e1404a2b0)                       | MIT                             | Small Rust props/photos reader with long file timeout; explicitly inspired by GRsync; no BLE/pagination/auth/tests                   | `REFERENCE_ONLY`; convergence is not independent evidence                                                                              |
| [`dm-zharov/ricoh-gr-bluetooth-api`](https://github.com/dm-zharov/ricoh-gr-bluetooth-api)             | commit [`8c55b79`](https://github.com/dm-zharov/ricoh-gr-bluetooth-api/tree/8c55b79928295f4c0f9a8b0f6f4e1015aeb3d016)       | Unlicense                       | Documentation of BLE services/value tables across several cameras; no code/tests/firmware record                                     | `LICENCE_REVIEW_REQUIRED`; README cites an unlicensed THETA specification source, so the dedication does not settle provenance         |
| [`CursedHardware/ricoh-wireless-protocol`](https://github.com/CursedHardware/ricoh-wireless-protocol) | commit [`2dc435f`](https://github.com/CursedHardware/ricoh-wireless-protocol/tree/2dc435f73ed127aa6a7f4b991f38f1d1a74b73d7) | None found; GitHub licence null | OpenAPI/definition material reportedly extracted from Image Sync APK; broad HTTP/BLE surface; no tests/firmware evidence             | `PROHIBITED_PENDING_HUMAN_LEGAL_REVIEW`; do not copy or vendor                                                                         |
| [`Nielk74/ricoh-gr3-android`](https://github.com/Nielk74/ricoh-gr3-android)                           | commit [`2da1a82`](https://github.com/Nielk74/ricoh-gr3-android/tree/2da1a822e2945da507ead5dfd2d4ed95dee26bda)              | None found; GitHub licence null | Kotlin Android app, selected-network socket binding, tests, and GR III Linux BLE investigation; vendors other candidate material     | Code: `PROHIBITED_PENDING_HUMAN_LEGAL_REVIEW`; hardware observations: `REFERENCE_ONLY`                                                 |
| [`thomfang/ricoh-gr-companion`](https://github.com/thomfang/ricoh-gr-companion)                       | commit [`94781dc`](https://github.com/thomfang/ricoh-gr-companion/tree/94781dcc080b9173b28de96315d2379de257c3ff)            | None found; GitHub licence null | iOS Scripting implementation; self-reported GR IIIx firmware 1.21 manual-Wi-Fi/live-view validation; GR IV profile marked unverified | Code: `PROHIBITED_PENDING_HUMAN_LEGAL_REVIEW`; validation status: `REFERENCE_ONLY`                                                     |

No source code, extracted definitions, firmware, credentials, or private media
was copied into this repository.

### Declared licence notices

- clyang/GRsync's MIT notice names Cheng-Lin Yang (2015).
- mneumann/ricoh-gr-iii-tools' BSD-2-Clause notice names Michael Neumann
  (2023); its conditions and disclaimer would need to be retained for any
  authorized reuse.
- genya0407/grsync's MIT notice names Yusuke Sangenya (2023).
- dm-zharov declares an Unlicense and no separate NOTICE, but its provenance
  caveat prevents this audit from treating the declaration as clearance for
  derived material.
- The three no-licence repositories have no reuse grant; default copyright and
  human/legal review apply.

## Facts and evidence quality

### Source-verified facts

- Four candidates declare MIT, BSD-2-Clause, MIT, and Unlicense respectively;
  CursedHardware, Nielk74, and thomfang have no licence file and a null GitHub
  licence field.
- Several projects describe a local HTTP surface around `/v1/props` and
  `/v1/photos`, with different media routes, pagination, and response shapes.
- Nielk74 vendors copies of other public repositories, including unlicensed
  material; apparent convergence is therefore not necessarily independent.
- CursedHardware's GR III and GR IIIx definition blobs are identical and it has
  no GR IV definition.
- No candidate provides verifiable, citable HDF local-protocol evidence;
  thomfang mentions an uncited external GR IV HDF observation in its README,
  which remains an unconfirmed community claim.

### Hardware-derived or self-reported facts

- Nielk74 reports GR III firmware 1.92 and 2.10 tests on Linux/BlueZ: bonding
  required, identity/credentials readable, WLAN network-type write rejected
  with `0x80`, and no automatic Wi-Fi start observed during the tested BLE
  session. This is a third-party direct-hardware observation reported by the
  source; under the project's evidence vocabulary it remains
  `COMMUNITY-DOCUMENTED` until independently reproduced by the project on the
  exact target combination. It is not evidence for phone behavior or other
  models.
- thomfang reports a complete manual-Wi-Fi/live-view path on GR IIIx firmware
  1.21 using an iPhone/Scripting environment. The source itself marks other
  operations/models as requiring validation; this remains a self-reported
  `COMMUNITY-DOCUMENTED` project claim until independently reproduced.

### Inference that must remain UNKNOWN

- A BLE authentication/session handshake may be needed for automatic handoff.
- Any particular `/v1` media route or `after` cursor shape generalizes across
  firmware.
- HTTP requests are unauthenticated; the absence of an observed token is not
  proof.
- HDF or GR IV shares GR III/GR IIIx BLE, Wi-Fi, media, or identity behavior.
- Community implementations' platform behavior generalizes to Android OEMs or
  iOS versions.

## Conflicts not normalized into a contract

1. **Automatic handoff:** official material describes automatic switching;
   community definitions describe a network-type write; Nielk74 reports that
   write rejected on GR III 1.92/2.10; thomfang uses manual Wi-Fi.
2. **Media routes:** candidates disagree between `/v1/photos`, an additional
   photos-information route, and different response shapes.
3. **Pagination:** `after` is treated as a path-like cursor by some projects,
   a date-time by another definition, and omitted by another client.
4. **Authentication:** HTTP auth is not demonstrated; BLE authentication is
   explicitly unresolved.
5. **Firmware/model coverage:** no overlapping phone tests establish HDF/GR IV
   parity, and the available firmware observations do not overlap across the
   two positive project claims.

## Reuse and legal boundary

The source policy requires recording the source and licence, preferring
behavioral understanding, independently implementing behavior, preserving
attribution where reuse is authorized, and escalating legal uncertainty. A
permissive licence on a wrapper does not necessarily cover extracted protocol
definitions or third-party material embedded in it. This document makes no
legal conclusion.

Accordingly:

- MIT/BSD sources may be considered for a later licence-reviewed component, but
  clean-room reimplementation is preferred for the protocol behavior.
- Unlicense material with unclear provenance requires human legal review before
  any definition text or code is reused.
- No-licence repositories and APK-derived material are reference-only pending
  human/legal review; they must not be copied or vendored.

## Provisional adapter recommendation

**Specification only; no implementation or dependency selection yet.** If a
separate human-approved task is created, its narrowest defensible shape would
be:

- manual-local-Wi-Fi first; automatic BLE handoff remains `UNKNOWN`/`PARTIAL`;
- read-only reachability/status, a bounded media page, and at most one
  explicitly non-sensitive metadata/thumbnail observation;
- no writes, transfer queue, live view, shutter, focus, parameter changes,
  firmware operations, BLE writes, or power-off operations;
- compile-time/installation kill switch, synthetic fallback, and explicit
  “experimental/unverified” language;
- server-side redaction before any status/media output leaves the adapter;
- no capability or evidence-matrix update until a stamped physical run exists.

This recommendation is not a production contract. A later adapter task requires
human/legal review, dependency governance, exact scope, and the hardware gate.

## Sources and retrieval

The candidate URLs and pinned commits above were retrieved on 2026-09-19. The
audit also cross-checks the existing official and platform sources in
`docs/research/ricoh-protocol-feasibility.md`, plus:

- [`ricohapi/theta-api-specs`](https://github.com/ricohapi/theta-api-specs),
  cited by dm-zharov and without a licence file;
- [Secrets of Ricoh GR IIIx 802.11](https://notes.secretsauce.net/notes/2022/06/16_ricoh-gr-iiix-80211-reverse-engineering.html),
  used only as corroborating community reference.

## Required human/hardware follow-up

- Human/legal review is required before any code/definition reuse, especially
  for APK-derived, unlicensed, vendored, or THETA-derived material.
- The physical spike remains required for GR III/GR IIIx, at least one HDF
  variant, and GR IV before support claims or production transport.
- Nielk74's negative GR III result and thomfang's narrow GR IIIx claim should be
  independently reproduced on target phones/firmware when hardware becomes
  available.
