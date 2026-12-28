# Foundation dependency and compatibility decisions

**Status:** Recorded for `RICOH-FOUNDATION-001`; provisional and reviewable
**Date:** 2026-09-19
**Scope:** The React Native/TypeScript foundation only. This document selects the
framework/toolchain baseline and records what is deliberately not selected. It
does not select camera-protocol, BLE, Wi-Fi, persistence, navigation, or
product dependencies.

This record follows `docs/policies/dependency-governance.md`: purpose, health,
license, security, native footprint, alternatives, and lock-in are stated for
each dependency, and native dependencies receive extra scrutiny.

## 1. Selected framework and platform matrix

| Item                        | Selected value                           | Evidence quality | Basis                                                                                           |
| --------------------------- | ---------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------- |
| Framework                   | React Native 0.87.1 (framework-free CLI) | `OFFICIAL`       | Current stable docs line and current official template `package.json`                           |
| UI runtime                  | React 19.2.3                             | `OFFICIAL`       | Official RN 0.87 template pins `react` and `react-test-renderer` to `19.2.3`                    |
| Language                    | TypeScript 6.0.3 (`^6.0.3`)              | `OFFICIAL`       | Official RN 0.87 template devDependency                                                         |
| New Architecture            | Enabled (`newArchEnabled=true`)          | `OFFICIAL`       | RN default from 0.76; template `gradle.properties` enables it                                   |
| Android `minSdkVersion`     | 24 (Android 7.0)                         | `OFFICIAL`       | Official RN 0.87 template `android/build.gradle`                                                |
| Android `compileSdkVersion` | 37                                       | `OFFICIAL`       | Official RN 0.87 template `android/build.gradle`                                                |
| Android `targetSdkVersion`  | 36 (Android 16)                          | `OFFICIAL`       | Official RN 0.87 template `android/build.gradle`                                                |
| Android Build Tools         | 37.0.0                                   | `OFFICIAL`       | Official RN 0.87 template `android/build.gradle`                                                |
| Android NDK                 | 27.1.12297006                            | `OFFICIAL`       | Official RN 0.87 template `android/build.gradle`                                                |
| Kotlin                      | 2.2.0                                    | `OFFICIAL`       | Official RN 0.87 template; `@react-native/gradle-plugin` pins the same version                  |
| Android Gradle Plugin       | 9.2.1                                    | `OFFICIAL`       | `@react-native/gradle-plugin/gradle/libs.versions.toml`, shipped inside the installed RN 0.87.1 |
| Gradle wrapper              | 9.4.1                                    | `OFFICIAL`       | Official RN 0.87 template `gradle/wrapper/gradle-wrapper.properties`                            |
| Android JDK                 | 17                                       | `OFFICIAL`       | RN 0.87 environment setup documentation recommends JDK 17                                       |
| iOS deployment target (min) | iOS 15.1                                 | `OFFICIAL`       | `react-native/scripts/cocoapods/helpers.rb` in RN 0.87.1 (`min_ios_version_supported`)          |
| Minimum Xcode               | 16.1                                     | `OFFICIAL`       | `react-native/scripts/cocoapods/helpers.rb` in RN 0.87.1 (`min_xcode_version_supported`)        |
| CocoaPods                   | `>= 1.13`, excluding 1.15.0/1.15.1       | `OFFICIAL`       | Official RN 0.87 template `Gemfile`                                                             |
| Node.js                     | `^22.13.0`, `^24.3.0`, or `>= 26.0.0`    | `OFFICIAL`       | `react-native` and `metro` `engines` in RN 0.87.1; foundation pins the same range               |
| Package manager / lockfile  | npm 11.19.0, `package-lock.json` v3      | `OFFICIAL`       | Single authoritative lockfile committed; npm is the only installer used                         |

Official sources:

- React Native versions index (0.87 current stable): https://reactnative.dev/versions
- React Native 0.87.0 release: https://github.com/react/react-native/releases/tag/v0.87.0
- React Native environment setup (Node 22.11.0+, JDK 17): https://reactnative.dev/docs/set-up-your-environment
- React Native "without a framework" path: https://reactnative.dev/docs/getting-started-without-a-framework
- Official RN 0.87 template `package.json`: https://github.com/react-native-community/template/blob/0.87-stable/template/package.json
- Official RN 0.87 template `android/build.gradle`: https://github.com/react-native-community/template/blob/0.87-stable/template/android/build.gradle
- RN 0.87.1 CocoaPods platform constants: https://github.com/facebook/react-native/blob/v0.87.1/packages/react-native/scripts/cocoapods/helpers.rb
- React Native New Architecture: https://reactnative.dev/architecture/landing-page

### Framework vs Expo decision

The foundation uses the framework-free React Native CLI template rather than
Expo. The platform research (`docs/research/platform-constraints.md`) records
that the product needs narrow native ports, explicit Android selected-network
binding, and iOS route/restoration control. The official RN documentation
recommends a framework for new apps but explicitly supports the
framework-free path. Expo is not rejected permanently; it is deferred to the
feasibility checkpoint because the native port shape is not yet hardware-
validated. This is a planning decision, not hardware proof.

### Template deviations (intentional)

The official template ships two additional runtime dependencies that the
foundation deliberately omits:

- `@react-native/new-app-screen`
- `react-native-safe-area-context`

Both exist only to render the template's demo welcome screen. The foundation
root is an intentional placeholder with no product UI, so neither is installed.
There is no `src/` product tree yet; the root `App.tsx` is a non-product smoke
screen. If a later, separately reviewed task needs safe-area handling it must
re-justify the dependency then.

## 2. Dependency decisions by boundary

Each decision states purpose, health/license/security, native footprint,
alternatives, and lock-in. License values were read from the installed
`package.json` files; all runtime and dev dependencies are permissive
(MIT or Apache-2.0).

### Native transport (BLE, Wi-Fi association/routing, bound local HTTP)

**Decision: no dependency selected.** No BLE, Wi-Fi, network-routing, or HTTP
client package is installed. Per ADR-001 and `docs/architecture/overview.md`,
transport is a narrow native port whose shape depends on the physical
feasibility spike. Selecting a library now would encode unverified routing and
background assumptions. Alternatives deliberately left open: a community
BLE library, a first-party Turbo Native Module, or platform code inside the
narrow native module. Lock-in is currently zero. Removal cost is zero.

### Persistence

**Decision: no dependency selected.** Per ADR-004, a versioned local relational
store behind repository interfaces is required, but the SQLite library choice is
deferred until New Architecture/migration behavior is assessed. Installing a
database now would be unjustified. Lock-in is zero.

### Navigation / state

**Decision: no dependency selected.** The foundation has one placeholder
screen and no navigation or global store. The architecture requires separated
connection/domain/sync/persistent/UI state owners; a state library chosen before
those boundaries have tests would risk a single global store. Lock-in is zero.

### Testing

| Package                      | Version  | License | Purpose                                                    |
| ---------------------------- | -------- | ------- | ---------------------------------------------------------- |
| `jest`                       | ^29.7.0  | MIT     | Unit/integration test runner; official RN template choice  |
| `@react-native/jest-preset`  | 0.87.1   | MIT     | RN transform/module mocks aligned to the framework version |
| `react-test-renderer`        | 19.2.3   | MIT     | Renders the placeholder root without a device              |
| `@types/jest`                | ^29.5.14 | MIT     | Jest typings for typecheck                                 |
| `@types/react-test-renderer` | ^19.1.0  | MIT     | Renderer typings                                           |
| `@types/react`               | ^19.2.0  | MIT     | React typings                                              |

Jest 29 is the version the current RN template pins, so it is the
lowest-risk choice. Vitest or node:test were considered; both would require
custom RN transforms and would diverge from the framework's supported test
path. Lock-in is moderate but reversible: tests are plain `jest` APIs.

### Build and toolchain

| Package                                                | Version | License    | Purpose                                               |
| ------------------------------------------------------ | ------- | ---------- | ----------------------------------------------------- |
| `@react-native-community/cli`                          | 20.2.0  | MIT        | `react-native` CLI commands (`test`, `build-android`) |
| `@react-native-community/cli-platform-android`         | 20.2.0  | MIT        | Android build/run commands                            |
| `@react-native-community/cli-platform-ios`             | 20.2.0  | MIT        | iOS build/run commands                                |
| `@react-native/babel-preset`                           | 0.87.1  | MIT        | Babel transform for RN/JSX                            |
| `@babel/core` / `@babel/preset-env` / `@babel/runtime` | ^7.25.x | MIT        | Base Babel toolchain                                  |
| `@react-native/metro-config`                           | 0.87.1  | MIT        | Metro bundler config                                  |
| `@react-native/typescript-config`                      | 0.87.1  | MIT        | Shared `tsconfig.json` base                           |
| `typescript`                                           | ^6.0.3  | Apache-2.0 | Typecheck (`tsc --noEmit`)                            |

All of the above are the exact versions the official RN 0.87 template pins,
except where the template uses a wider range. Versions are pinned to the RN
release so that a framework upgrade is the single point of change.

### Formatting and lint

| Package                       | Version | License | Purpose                            |
| ----------------------------- | ------- | ------- | ---------------------------------- |
| `prettier`                    | 2.8.8   | MIT     | Formatting; matches RN template    |
| `eslint`                      | ^8.57.1 | MIT     | Linting; matches RN template range |
| `@react-native/eslint-config` | 0.87.1  | MIT     | React Native lint rules            |

Prettier 2.8.8 is intentionally the template-pinned version rather than
Prettier 3; moving major versions would change formatting output and is a
separate, reviewable change.

### Deliberately avoided dependencies

- Expo / Expo SDK — deferred pending the native port shape (see above).
- Any BLE/Wi-Fi/HTTP package — deferred pending physical evidence.
- SQLite/ORM/state/navigation packages — deferred per ADRs and architecture.
- Hosted secret-scanning or dependency-audit SaaS — no account, credential, or
  paid service is authorized; the foundation uses a local script and `npm audit`.
- `@react-native/new-app-screen` and `react-native-safe-area-context` — template
  demo dependencies with no foundation purpose.

## 3. Supply-chain and security notes

- One package manager (npm) and one lockfile (`package-lock.json`, lockfile v3)
  are authoritative. `npm ci` must be used in CI to honor the lockfile exactly.
- `npm audit --audit-level=high` is the dependency check. At foundation time it
  reported `found 0 vulnerabilities`. Audit fixes are never force-applied; a
  finding is triaged as its own change.
- `scripts/check-secrets.mjs` is a dependency-free, high-signal scanner over
  tracked and untracked files. It is not a full secret-scanning product and does
  not replace a hosted scanner in CI. Ignore rules are not a substitute for it.
- Native install scripts are a known supply-chain risk. Only the framework's own
  toolchain is installed; no camera-protocol or hardware package is present.
- Android release signing still uses the template debug keystore
  (`android/app/debug.keystore`, ignored by Git). This is a development
  convenience only and is not production signing evidence.
- CI third-party actions: none beyond GitHub first-party actions
  (`actions/checkout`, `actions/setup-node`, `actions/setup-java`). No
  marketplace action is used for the Android job; the GitHub-hosted runner
  provides the Android SDK.

## 4. Reproducible foundation commands

Run from the repository root. `npm ci` is used to restore the exact lockfile.

| Check                  | Command                        | Notes                                                        |
| ---------------------- | ------------------------------ | ------------------------------------------------------------ |
| Install (reproducible) | `npm ci`                       | Honours `package-lock.json` exactly                          |
| Format check           | `npm run format:check`         | Prettier over tracked source                                 |
| Lint                   | `npm run lint`                 | ESLint with `@react-native` config                           |
| Typecheck              | `npm run typecheck`            | `tsc --noEmit`                                               |
| Unit/integration tests | `npm test` / `npm run test:ci` | Jest; `test:ci` adds `--ci --coverage`                       |
| Android build          | `npm run android:build`        | Requires Android SDK + JDK 17 (not available here)           |
| iOS build              | `npm run ios:build`            | Requires macOS + Xcode 16.1+ (not available on Windows)      |
| Secret check           | `npm run secrets:check`        | Local `scripts/check-secrets.mjs`                            |
| Dependency audit       | `npm run deps:audit`           | `npm audit --audit-level=high`                               |
| Combined local gate    | `npm run verify`               | format, lint, typecheck, test, secret check (no build/audit) |
| Whitespace/diff check  | `git diff --check`             | Fails on conflict markers/trailing whitespace                |

## 5. Environment availability observed on 2026-09-19 (Windows)

- Node v24.21.0 and npm 11.19.0: available.
- JDK 17.0.8: available.
- Android SDK / `ANDROID_HOME`: **not set**; `adb`, `sdkmanager`, and `gradle`
  are not on `PATH`. `npm run android:build` therefore fails at Gradle
  configuration with "SDK location not found". The build toolchain download and
  Gradle plugin configuration were reached, which is partial evidence, not a
  build result.
- `xcodebuild`: not present. `npm run ios:build` fails immediately. An iOS
  build is expected to be impossible on this Windows environment.

These are environment limitations, not foundation defects. They are reproduced
exactly in the task return and must be re-run on a provisioned machine before
the Android build is claimed as passing.

## 6. Explicit unknowns

- Whether the framework-free native module shape survives real Android
  selected-network binding and iOS restoration is `UNKNOWN` until
  `RICOH-HW-EXEC-001`.
- Android API 36/37 local-network protection effects on direct camera IPs are
  `UNKNOWN`.
- The persistence, transport, navigation, and state package choices remain
  open decisions in `tasks/plan.md`.
- iOS verification is `UNKNOWN` until macOS/Xcode infrastructure exists.
- No physical-camera or hardware claim is made by this document.
