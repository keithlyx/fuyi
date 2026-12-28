# Release and store-readiness strategy

**Status:** Planning only; no signing, accounts, or deployment performed

## Release channels

1. Development builds with mock camera and deterministic fixtures.
2. Android internal testing and iOS local/device development.
3. Google Play closed testing and TestFlight after hardware/privacy gates.
4. Staged production rollout only after human store approval.

## Required pre-release gates

- Product-owner approval of PRD, architecture, risk register, capability
  support matrix, and scope.
- Real-camera evidence for each claimed model/firmware/platform capability.
- Deterministic unit/integration/UI/E2E and migration checks.
- Android build and device/network matrix; iOS build when macOS/Xcode CI is
  available.
- Accessibility, privacy, permission, security, dependency, and secret-scan
  review.
- Diagnostic redaction and telemetry-off verification.
- Dogfood scenarios and reproducible bug disposition.

## Store preparation

Maintain human-reviewed documentation for:

- package identifiers, signing, keystore/certificates, and secret storage;
- developer accounts and role access;
- permission declarations and usage descriptions;
- privacy policy/data-safety answers;
- screenshots, metadata, support/privacy URLs, content ratings;
- export/compliance questions and review notes;
- beta groups, staged rollout, rollback, and support contact.

Signing material, credentials, paid services, store publication, and production
deployment are human-gated and must never enter the repository.

## Rollout and rollback

- Release a build with an immutable app commit/build identity.
- Start with a small internal/hardware cohort.
- Monitor opt-in aggregate health signals and user-reported bugs without
  collecting private photographs.
- Pause rollout when connection/transfer regressions or privacy failures appear.
- Keep prior approved build and migration rollback/recovery plan available.
- Never auto-update camera firmware through undocumented paths.

## Current non-claims

This document does not select CI vendors, signing providers, telemetry vendors,
minimum OS versions, store dates, or production thresholds. Those depend on the
foundation dependency review, physical evidence, and human approval.
