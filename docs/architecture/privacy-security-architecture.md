# Privacy and security architecture

**Status:** Proposed; release hardening remains future work

## Data minimization

Core camera operation requires no account. Photographs remain on-device by
default. The app does not upload photographs, diagnostics, or telemetry unless
a future feature receives explicit opt-in and separate review.

Do not log or send:

- camera Wi-Fi passwords, pairing codes, credentials, cookies, or tokens;
- photograph bytes, thumbnails, raw EXIF/GPS, or photo content;
- filenames/paths in remote telemetry unless a reviewed support case requires
  local-only evidence;
- precise GPS, serial numbers, MAC/BLE addresses, SSIDs, or unnecessary stable
  identifiers.

Local diagnostics use model family, firmware, app build/commit, OS/device model,
phase transitions, timings, sanitized error categories, counts, and throughput
buckets. A user-shareable bundle is generated locally and reviewed for
redaction before export.

## Threat model

| Asset/threat                 | Boundary/control                                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Camera Wi-Fi/pairing secrets | OS-secure storage where required; never logs/telemetry; clear on unpair/remove                                                |
| Local database               | App-private storage, OS encryption assumptions documented, migration tests, no raw credentials                                |
| Photo-library access         | Point-of-use, least-privilege picker/add-only flows, explain purpose, re-check authorization                                  |
| Camera-local HTTP            | Route-bound native transport, strict endpoint/profile allow-list, no broad cleartext exception, validate response sizes/types |
| Untrusted camera responses   | Parse/validate at adapter boundary, bounded pages/streams, no raw payload in UI/logs                                          |
| Native bridge                | Small typed API, cancellation, lifecycle tests, no arbitrary command/eval surface                                             |
| Future cloud/account feature | Separate module and consent boundary; never required by core camera operation                                                 |
| Dependency supply chain      | Written justification, licence/security/activity review, lockfile/audit/secret scan                                           |
| Diagnostics export           | Local explicit user action, redaction, no photos/GPS/credentials, revocable/shareable file                                    |

## Authentication and trust assumptions

The camera-local network is not treated as a trusted internet network merely
because the phone joined it. The app validates the expected camera protocol,
limits operations by capability, and surfaces unexpected responses as errors.
Any Ricoh authentication/session behavior discovered in hardware research is
documented without exposing secrets.

## Privacy acceptance criteria

- Fresh install requests no camera/photo/location permission before a feature
  needs it.
- Denied permissions produce clear reduced functionality and a recovery path.
- Logs and diagnostics pass automated secret/identifier redaction tests plus a
  human sample review before Beta.
- A local-only mode remains usable without telemetry or account services.
- Any new retained identifier has a written purpose, retention, and deletion
  decision.
