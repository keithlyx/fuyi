# ADR-001: Use React Native with narrow native ports

## Status

Proposed — requires product-owner and architecture review

## Context

The product targets Android and iOS, prefers React Native with TypeScript, and
must handle BLE, camera-created Wi-Fi, route-bound local HTTP, photo-library
access, and mobile lifecycle interruptions. Official React Native guidance
supports native modules, platform-specific files, and the current New
Architecture. The feasibility research shows that platform routing and
background behavior are central reliability risks.

## Decision

Use React Native/TypeScript for presentation and domain/application
orchestration. Define narrow typed native ports for BLE, Wi-Fi association and
network binding, local HTTP streaming, background transfer, permissions, and
photo-library operations. Keep protocol interpretation and product policy in
platform-neutral TypeScript/domain modules where possible.

Do not force raw GATT/socket lifecycles or background work through a broad
JavaScript-only abstraction.

## Alternatives considered

- **All-native Kotlin + Swift:** maximizes platform control but duplicates the
  product/UI/domain surface and conflicts with the stated React Native
  preference.
- **JavaScript-only networking/BLE libraries:** reduces native code but cannot
  be assumed to preserve Android selected-network routing, iOS restoration, or
  OS background semantics.
- **Framework/dependency selection now:** premature before the real protocol
  and route behavior are hardware-validated.

## Consequences

- Shared product logic and UI remain easier to test and evolve.
- Native modules require two implementations, typed contracts, lifecycle tests,
  and platform-specific release maintenance.
- Dependency selection is deferred to a written compatibility task.
- The hardware spike must validate the native seams before a simulator grows.

## Evidence

- React Native architecture: https://reactnative.dev/architecture/landing-page
- Native modules/Codegen: https://reactnative.dev/docs/turbo-native-modules-introduction
- Platform-specific code: https://reactnative.dev/docs/platform-specific-code
- Platform research: `docs/research/platform-constraints.md`
