# Preliminary Ricoh capability matrix

**Status:** Planning baseline; no project capability is hardware-verified
**Date:** 2026-09-18

This matrix records the strength of a product-planning claim, not a promise of
launch support. It is intentionally conservative. A `SUPPORTED` or `PARTIAL`
entry based on official app behavior does not prove that an independent adapter
will work. Release support requires the relevant model, firmware, platform,
and app build to pass hardware evidence.

GR IV HDF is shown as a research-only column because public product/app
material may mention HDF support, but this project has not established a
variant-specific source and the product brief names GR IV (not GR IV HDF) as
the secondary target. Its cells therefore remain `UNKNOWN` unless a future
source or hardware result names the exact variant.

## Vocabulary

### Capability status

- `SUPPORTED` — sufficient evidence for the stated scope; still subject to
  project hardware validation before release.
- `PARTIAL` — a bounded operation, official-app surface, model/firmware subset,
  or community implementation is evidenced, but coverage is incomplete.
- `UNSUPPORTED` — the cited official surface explicitly says the operation is
  unavailable for this model/scope. This does not prohibit a future independent
  discovery unless separately established.
- `UNKNOWN` — evidence is insufficient or contradictory.

### Evidence quality

`OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`, `HARDWARE-VERIFIED`,
`INFERRED`, `UNKNOWN`.

Cells use `STATUS / EVIDENCE`. The matrix contains no `HARDWARE-VERIFIED`
cells because the feasibility spike has not yet been run.

## Matrix

| Capability                        | GR III                                                               | GR IIIx                                                              | GR III HDF                                                | GR IIIx HDF                                               | GR IV                                                     | GR IV HDF                                          |
| --------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------- |
| BLE discovery/pairing             | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN / OFFICIAL app only`                             | `UNKNOWN / OFFICIAL app only`                             | `UNKNOWN / OFFICIAL app only`                             | `UNKNOWN / OFFICIAL app only`                      |
| BLE model/status/firmware         | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Camera wake                       | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Automatic BLE → Wi-Fi handoff     | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED (contradictory)`          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED (contradictory)`          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Manual camera Wi-Fi/local HTTP    | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Basic status/properties           | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Bounded media listing             | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Thumbnail retrieval               | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| JPEG transfer                     | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| RAW/DNG transfer                  | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Video transfer                    | `UNKNOWN / OFFICIAL app surface varies`                              | `UNKNOWN / OFFICIAL app surface varies`                              | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Transfer status/resume            | `UNKNOWN`                                                            | `UNKNOWN`                                                            | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Live view                         | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Remote shutter/self-timer         | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL app only`                             | `PARTIAL / OFFICIAL app only`                             | `PARTIAL / OFFICIAL app only`                             | `UNKNOWN / no variant-specific source established` |
| Exposure read/write               | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Focus/tap AF                      | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `PARTIAL / OFFICIAL + COMMUNITY-DOCUMENTED`                          | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| General camera setting read/write | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `PARTIAL / COMMUNITY-DOCUMENTED`                                     | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `UNKNOWN`                                          |
| Image Control read/write          | `UNSUPPORTED / OFFICIAL GR WORLD surface; local API UNKNOWN`         | `UNSUPPORTED / OFFICIAL GR WORLD surface; local API UNKNOWN`         | `UNKNOWN`                                                 | `UNKNOWN`                                                 | `PARTIAL / OFFICIAL (firmware gate)`                      | `UNKNOWN`                                          |
| Firmware information              | `PARTIAL / OFFICIAL app + community`                                 | `PARTIAL / OFFICIAL app + community`                                 | `PARTIAL / OFFICIAL app`                                  | `PARTIAL / OFFICIAL app`                                  | `PARTIAL / OFFICIAL app`                                  | `UNKNOWN / no variant-specific source established` |
| Firmware update through companion | `UNSUPPORTED / OFFICIAL (removable-media update)`                    | `UNSUPPORTED / OFFICIAL (removable-media update)`                    | `UNSUPPORTED / OFFICIAL (removable-media update)`         | `UNSUPPORTED / OFFICIAL (removable-media update)`         | `PARTIAL / OFFICIAL GR WORLD`                             | `UNKNOWN`                                          |
| Geotagging                        | `PARTIAL / OFFICIAL GR WORLD/Image Sync; platform validation needed` | `PARTIAL / OFFICIAL GR WORLD/Image Sync; platform validation needed` | `PARTIAL / OFFICIAL GR WORLD; platform validation needed` | `PARTIAL / OFFICIAL GR WORLD; platform validation needed` | `PARTIAL / OFFICIAL GR WORLD; platform validation needed` | `UNKNOWN / no variant-specific source established` |

## Reading the matrix correctly

- `OFFICIAL app only` means Ricoh documents a feature in its application; it
  does not validate an independent protocol adapter.
- `COMMUNITY-DOCUMENTED` means public implementations or observations converge
  on a behavior; it is not a licence to copy code and is not project hardware
  evidence.
- `UNSUPPORTED` is scoped to the cited surface. For example, GR WORLD's
  Image Control documentation says it is for GR IV and not the GR III family;
  it does not prove that every undocumented local route is impossible.
- `PARTIAL` is the safe default for a promising but incomplete protocol
  observation. It must not be rendered as a green checkmark without the model,
  firmware, platform, and evidence details.

## Evidence sources

- Ricoh GR WORLD: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/
- GR WORLD Image Control: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/imagecontrol/
- GR WORLD connection/firmware: https://www.ricoh-imaging.co.jp/english/products/app/gr-world/connect.html and https://www.ricoh-imaging.co.jp/english/products/app/gr-world/firmup/
- Ricoh Image Sync: https://www.ricoh-imaging.co.jp/english/products/app/image-sync2/
- Image Sync functional guide: https://www.ricoh-imaging.co.jp/english/products/app/image-sync2/manual-00.html
- `clyang/GRsync` (MIT): https://github.com/clyang/GRsync
- `mneumann/ricoh-gr-iii-tools` (BSD-2-Clause): https://github.com/mneumann/ricoh-gr-iii-tools
- `genya0407/grsync` (MIT): https://github.com/genya0407/grsync
- `dm-zharov/ricoh-gr-bluetooth-api` (Unlicense): https://github.com/dm-zharov/ricoh-gr-bluetooth-api
- CursedHardware protocol research (licence not established): https://github.com/CursedHardware/ricoh-wireless-protocol
- Nielk74 feasibility and BLE/Wi-Fi investigation (licence not established): https://github.com/Nielk74/ricoh-gr3-android and https://raw.githubusercontent.com/Nielk74/ricoh-gr3-android/main/research/BLE_WIFI_WAKE_INVESTIGATION.md
- `thomfang/ricoh-gr-companion` (unverified profiles): https://github.com/thomfang/ricoh-gr-companion

Source and licensing uncertainty is governed by
`docs/policies/source-and-licensing.md`. No source code was copied into this
repository.

## Update rule

After every physical run, update the relevant cell only through a reviewed
evidence record that names exact model, firmware, phone, OS, app commit/build,
steps, expected/actual result, and sanitized logs. A failed or partial run may
improve evidence quality about a failure without changing a capability to
`SUPPORTED`. The matrix is not ready for launch claims until the first spike
and repeat runs complete.
