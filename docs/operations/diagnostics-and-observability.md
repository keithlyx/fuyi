# Diagnostics and observability plan

**Status:** Proposed; no telemetry vendor selected

## Local diagnostic event shape

Each event may contain:

- app version/commit and platform build;
- OS version/API and phone model class;
- camera family/variant and firmware, only when the user has connected it;
- high-level phase/state transition;
- duration bucket and retry attempt;
- categorized failure and retryability;
- media/transfer count and throughput buckets;
- capability status/evidence reference;
- local operation ID that is not a hardware identifier.

It must not contain photographs, image bytes/thumbnails, filenames, raw URLs,
credentials, passwords, tokens, precise GPS, serials, MAC/BLE addresses, SSIDs,
or unnecessary persistent identifiers.

## Local-first behavior

- Diagnostics are captured locally and useful without an account/network.
- A user explicitly requests export/share.
- The export is redacted, human-readable, and includes app/camera/OS identity
  needed for reproduction without unnecessary hardware identity.
- Users can clear local diagnostic history.

## Health measurement

Potential aggregate signals, only after privacy review and opt-in design:

- connection success/reconnect category and phase timing;
- transfer completion/recovery category and throughput bucket;
- crash state, app version, OS version, camera family;
- large-library page/render timing.

Telemetry can be disabled and is never required for connection, sync, or
diagnosis. No vendor is selected until privacy, cost, native/React Native
maturity, maintenance, and lock-in are reviewed in a separate decision.

## Support workflow

1. User sees an actionable local recovery instruction.
2. If unresolved, user exports a sanitized bundle.
3. Support maps the bundle to the exact capability/test/build.
4. Reproducible failures become bug records with regression coverage where
   feasible.
5. Any new diagnostic field receives a data-minimization review.
