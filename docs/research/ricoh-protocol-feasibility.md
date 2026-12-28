# Ricoh protocol and technical feasibility research

**Status:** Preliminary planning evidence, no project hardware verification
**Date:** 2026-09-18

This document records behavioral knowledge and uncertainty. It is not a
protocol specification, does not grant a legal right to use Ricoh software or
firmware, and must not be treated as evidence that an independent adapter will
work on every model or firmware.

## Executive conclusion

An independently implemented GR III/GR IIIx vertical slice is technically
plausible, but the BLE-to-Wi-Fi handoff is an architecture-threatening
unknown. Public evidence converges on a two-plane design and a local HTTP
surface for standard GR III/GR IIIx, while direct community testing conflicts
with the documented automatic handoff. HDF and GR IV local-protocol parity is
not established. Therefore:

- build the architecture around capability profiles and replaceable transports;
- make manual camera-Wi-Fi activation a supported recovery path;
- start read-only (status, ping, bounded media list, one safe item operation);
- do not inherit standard-model support by name;
- run the physical-camera spike before selecting deep dependencies or building
  a broad simulator.

## Officially documented behavior

Ricoh's current applications establish that compatible cameras can expose some
combination of:

- BLE discovery/pairing and reconnect;
- Wi-Fi image browsing and import;
- remote shutter and, for documented models, live-view shooting;
- battery/status display;
- GR IV firmware update through GR WORLD;
- GR IV Image Control save/write from firmware 1.04 onward.

Ricoh does not publish a complete public BLE/GATT and local REST contract in
the reviewed application documentation. Official app support is evidence that
the camera/application combination can perform an operation; it is not proof
that an independent implementation can use the same surface.

### Official references (`OFFICIAL`)

- GR WORLD overview: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/
- GR WORLD connection: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/connect.html
- GR WORLD firmware update: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/firmup/
- GR WORLD Image Control: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/imagecontrol/
- Image Sync overview: https://www.ricoh-imaging.co.jp/english/products/app/image-sync2/
- Image Sync functional guide: https://www.ricoh-imaging.co.jp/english/products/app/image-sync2/manual-00.html
- GR III firmware support: https://www.ricoh-imaging.co.jp/english/support/digital/gr3_s.html
- GR IIIx firmware support: https://www.ricoh-imaging.co.jp/english/support/digital/gr3x_s.html
- GR IV firmware support: https://www.ricoh-imaging.co.jp/english/support/digital/gr4_s.html

## Firmware and model observations

The reviewed sources report material gates:

- GR III / GR III HDF: GR WORLD requires firmware 2.00 or later; the current
  support page reports a later firmware revision.
- GR IIIx / GR IIIx HDF: GR WORLD requires firmware 1.50 or later; the current
  support page reports a later revision.
- GR IV / GR IV HDF: GR WORLD support and Image Control are firmware-sensitive;
  GR IV Image Control is documented from firmware 1.04 and later releases add
  HDF-related behavior.
- Image Sync release information documents GR III HDF and GR IIIx HDF support,
  while current Image Sync supported-model material is not a sufficient basis
  for claiming GR IV support.

Exact values are evidence inputs, not hard-coded product rules. The capability
model must retain the observed firmware and source reference.

## Community protocol convergence (`COMMUNITY-DOCUMENTED`)

Multiple public projects describe a standard GR III/GR IIIx local surface around:

- camera AP address commonly reported as `192.168.0.1`;
- `/v1/ping` and `/v1/props` for reachability/status;
- `/v1/photos` and photo information/download resources;
- transfer resources;
- a shoot action and a live-view/MJPEG stream;
- candidate parameter/configuration routes.

These names are recorded only to guide a future, sanctioned adapter test. The
application must not make them a public contract before hardware evidence.

Public sources examined:

- `clyang/GRsync`, MIT: https://github.com/clyang/GRsync
- `mneumann/ricoh-gr-iii-tools`, BSD-2-Clause: https://github.com/mneumann/ricoh-gr-iii-tools
- `genya0407/grsync`, MIT: https://github.com/genya0407/grsync
- `dm-zharov/ricoh-gr-bluetooth-api`, Unlicense: https://github.com/dm-zharov/ricoh-gr-bluetooth-api
- CursedHardware protocol definitions: https://github.com/CursedHardware/ricoh-wireless-protocol
- Nielk74 feasibility notes: https://raw.githubusercontent.com/Nielk74/ricoh-gr3-android/main/research/FEASIBILITY.md
- Nielk74 BLE/Wi-Fi investigation: https://raw.githubusercontent.com/Nielk74/ricoh-gr3-android/main/research/BLE_WIFI_WAKE_INVESTIGATION.md
- `thomfang/ricoh-gr-companion`: https://github.com/thomfang/ricoh-gr-companion

The examined CursedHardware, Nielk74, and `thomfang` material did not provide
a reusable licence suitable for copying. CursedHardware also describes
definitions extracted from Image Sync. The project will independently
implement behavior from observed contracts only after legal review where
needed. No source code or firmware was copied.

## Architecture-threatening contradiction: automatic handoff

Official Image Sync documentation describes automatic transition from Bluetooth
to camera Wi-Fi for relevant cameras. Direct community investigation reports
that a documented network-type write failed on GR III firmware versions while
BLE pairing, device information, and BLE shutter worked. The proposed
authenticated-session explanation is inference, not fact.

Planning consequence:

1. Do not make automatic BLE wake/handoff a prerequisite for all connection.
2. Represent `AUTO_HANDOFF` separately from `MANUAL_LOCAL_WIFI`.
3. Give the user an explicit recovery path to activate/select camera Wi-Fi.
4. Record the exact model, firmware, phone, OS, app build, and transport path
   in hardware evidence.
5. Do not classify a timed-out handoff as `UNSUPPORTED`; use `PARTIAL` or
   `UNKNOWN` until isolated.

## Safe first protocol slice

After the human gate, the first real-camera path should be read-only or
minimally mutating:

1. discover and pair;
2. attempt wake/handoff once;
3. use manual camera Wi-Fi if needed;
4. reach the local camera endpoint through a route-bound native transport;
5. read basic status;
6. list at most a small bounded page;
7. read metadata or transfer one explicitly non-sensitive test item;
8. stop before broad media enumeration, live view, control writes, or firmware
   operations.

The exact operator procedure is authoritative in
`docs/testing/physical-camera-feasibility-spike.md`.

## Capability/evidence boundary

No capability in this document is `HARDWARE-VERIFIED`. Preliminary status is
recorded in `docs/research/capability-matrix.md`. `SUPPORTED`, `PARTIAL`,
`UNSUPPORTED`, and `UNKNOWN` describe the strength of the product-planning
claim; `OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`,
`HARDWARE-VERIFIED`, `INFERRED`, and `UNKNOWN` describe evidence quality.
They must never be collapsed.

## Legal and source discipline

- Prefer official documentation and independent behavioral observation.
- Record URL/reference and licence for every community implementation examined.
- Do not copy code, extracted API definitions, firmware, credentials, or
  private photographs.
- Treat licence ambiguity and reverse-engineering boundaries as a human/legal
  review item; this plan makes no legal conclusion.

## Unresolved questions

- What exact BLE/session step enables official automatic Wi-Fi handoff?
- Do HDF variants share the standard GR III/GR IIIx GATT and local HTTP surface?
- Does GR IV share any endpoint, media identity, or BLE contract?
- Are listing, metadata, transfer, and RAW/JPEG relationships stable by
  firmware?
- Are requests authenticated or restricted on each model?
- Can background Android/iOS transfers use a camera-only network after
  suspension or process termination?
- Which Image Control and Setup fields are actually readable or writable?

All questions remain explicit in the risk register and feasibility tasks.
