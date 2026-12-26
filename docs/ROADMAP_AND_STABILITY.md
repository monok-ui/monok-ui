# Roadmap & Stability Policy

This document describes Monok UI's transparent maturity lifecycle, current platform verification status across Web, React Native, uni-app/Mini-Programs, iOS, Android, and Light DOM Web Components, and concrete next milestones toward `stable` releases.

## 1. Maturity Lifecycle

Every implementation entry in `registry/manifests/*.manifest.json` declares an explicit per-target maturity level:

```text
experimental  ->  preview  ->  stable  ->  deprecated
```

| Stage | Meaning | Promotion Criteria |
| :--- | :--- | :--- |
| **`experimental`** | Working contract or platform implementation with unit/compile checks, but missing full device/emulator runtime validation or awaiting API feedback. | Passes package build, typecheck, and mechanical gates (`pnpm run verify`). |
| **`preview`** | API shape and behavior contracts are ready for early adopters. Automated tests pass on target toolchains, though physical-device or cross-browser sign-off may still be pending. | Passes conformance/unit suites, accessibility invariants (ARIA, IME guards, RTL logical CSS, WCAG AA token contrast), and CI build checks. |
| **`stable`** | Production-hardened target with documented breaking-change policy and real-device/runtime sign-off. | Completes every relevant item in [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md), including screen-reader passes, real-device haptics/gestures, and full native toolchain CI. |
| **`deprecated`** | Retained temporarily for migration with an explicit replacement or sunset note; receives critical fixes only. | Announced in release notes with migration path documented in [Migration & Integration](./MIGRATION_AND_INTEGRATION.md). |

> **Transparency rule**: Monok UI does **not** label any target `stable` until physical hardware, DevTools, and native CI evidence are recorded in `registry/verifications/`.

## 2. Current Snapshot & Platform Matrix Status

Registry totals from [`registry/index.json`](../registry/index.json) (Wave 65 snapshot): **210** MIT schema-v1 manifests (**172** `official`, **2** `verified`, **36** `community` `@community/*` templates), spanning **3** Design Packs (`@monok/sculpted-solid`, `@monok/editorial`, `@monok/liquid-glass`), **484** `preview` implementations, and **24** `experimental` implementations (**508 total targets milestone!**; **0** `stable` today pending hardware sign-off).

| Platform / Runtime | Package / Location | Current State | Verified Today | Pending for `stable` |
| :--- | :--- | :--- | :--- | :--- |
| **Web (React)** | `@monok-ui/react` | `205 preview`, `3 experimental` (**208** targets milestone!) | Build, behavior conformance, IME/ARIA guards, RTL logical inline styles (Gate 7). | Cross-browser visual pass (Safari/Firefox/Edge HCM) & keyboard/screen-reader sign-off. |
| **Web (Vue 3)** | `@monok-ui/vue` | `156 preview` | Full core parity builds, conformance tests, RTL & accessibility contracts. | Live NVDA/VoiceOver pass & cross-browser motion verification. |
| **Web (Angular Signals)** | `@monok-ui/angular` | `78 preview` (**94** standalone components) | Signal-based adapters and registry manifest coverage (deterministic SSR IDs + `ngOnDestroy`). | Hydration SSR runtime smoke suite & TalkBack/VoiceOver pass. |
| **Web (CSS & Design Packs)** | `design-packs/*` | `4 preview` CSS artifacts (`55`/`54`/`53` modules) | WCAG 2.1 AA contrast (`verify-token-contrast.ts`), zero `backdrop-filter` in Sculpted Solid & Editorial, optical fallback in Liquid Glass. | Windows High Contrast Mode visual pass & reduced-transparency browser sweep. |
| **Web Components (Tier-2 Light DOM)** | [`@monok-ui/wc`](../packages/wc/README.md) | **72** Light DOM elements (`1` aggregate manifest in `preview`) | `happy-dom` unit suite (**179/179**), SSR-safe `SafeHTMLElement`, disconnected `attributeChangedCallback` guards, `"sideEffects"` preserved, standalone HTML interop demos. | Browser interop smoke tests inside Svelte 5, SolidJS, and Astro build pipelines. |
| **React Native (iOS / Android Fabric)** | `@monok-ui/react-native`, `@monok-ui/rn-native` | `35 preview`, `17 experimental` (**52** targets) | JS/TS contract parity, mock bridge unit tests (**31/31**, all **35** native modules), Expo module typings. | Physical iPhone/iPad & Android device testing (`Taptic Engine`, `HapticFeedbackConstants`, popover anchors, Dynamic Type / `fontScale`). |
| **uni-app & Mini-Programs** | [`@monok-ui/mp`](../packages/mp/README.md) | `3 preview`, `4 experimental` + **118** easycom SFCs | Pure zero-DOM ES2022 Vitest suite (**143/143**, **49** zero-DOM modules), WXSS compilation. | WeChat DevTools `<page-container>` audit, HBuilderX UTS build (`app-ios`/`app-android`), real WeChat WebView scroll-lock & IME testing. |
| **Native iOS (`MonokNativeCore`)** | `native/ios` | `1 preview` (35 shared services milestone incl. `Slug`, `CsvEscape`, `Duration`, `Semver`) | **36/36** `swift test` passing (warning-free Swift 6) + `xcodebuild` `generic/platform=iOS Simulator` **`BUILD SUCCEEDED`** on macOS Tahoe (`Swift 6.3.3`, `Xcode 26.6`). | Physical iPhone/iPad VoiceOver, Taptic Engine, iPad popover anchor, and swipe-to-dismiss verification. |
| **Native Android (`MonokNativeCore`)** | `native/android` | `1 preview` (35 shared services milestone incl. `Slug`, `CsvEscape`, `Duration`, `Semver`) | `kotlinc -jvm-target 17 -Werror` against `android-36` + **206/206** pure JVM smoke checks (`MonokNativeCoreJvmSmokeKt`). | Full Gradle build with Expo module linking, API 26–36 emulator/device run, and TalkBack pass. |

See [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md) for the **7** mechanical verification gates enforced by `pnpm run verify`, and [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md) for graduation evidence details.

## 3. Scope Boundaries

Monok UI remains strictly focused on:

- Zero-DOM behavior contracts (`@monok-ui/core`), isolated open Design Packs (`--mk-<design>-*`), and multi-framework/native adapters.
- **100% MIT** licensing with zero install scripts (`verify-manifest-hashes.ts` SHA-256 verification).
- **Explicitly out of scope**: charts / data-visualization engines and rich-text (WYSIWYG) editors. Monok containers stay composable with third-party libraries for those workloads.

## 4. Next Milestones

### Milestone A — Physical Device Verification (`iOS` & `Android`)
- Execute the full [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md) on physical iPhone/iPad and Android API 26–36 hardware.
- Verify VoiceOver, TalkBack, Dynamic Type / `fontScale = 1.3`, RTL mirroring, `UIAlertController` popover anchors, `UIDatePicker` Dark Mode wheels, and `allowInteractiveDismiss = false` lock behavior.
- Record signed verification receipts under `registry/verifications/` to begin graduating eligible targets from `preview` to `stable`.

### Milestone B — Automated Gradle & UTS CI
- Add CI jobs for full Android Gradle builds linking `@monok-ui/rn-native` (moving beyond standalone `kotlinc` + JVM smoke harness once runner virtualization/SDK caching is configured).
- Automate HBuilderX CLI / UTS compilation checks for `utssdk/app-ios/index.uts` and `utssdk/app-android/index.uts`.
- Expand WeChat Mini-Program DevTools headless checks for `design-packs/sculpted-solid/dist/mp/index.wxss` and single `<page-container>` invariants.

### Milestone C — Web Interop & Accessibility Graduation
- Run automated browser tests (Playwright/Axe) across Chromium, Firefox, and WebKit covering `website/`, `examples/flagship-app.html`, and `examples/interop/*.html` (including `wizard-and-errors-demo.html`).
- Execute live `dir="rtl"`, `prefers-reduced-motion`, `prefers-reduced-transparency`, Windows `forced-colors: active`, and CJK IME composition checks across all interactive primitives.
- Add live starter verification for Svelte 5, SolidJS, and Astro consuming `@monok-ui/wc` subpath `/register` entrypoints.

### Milestone D — Community Ecosystem & Governance
- Grow external `@community/*` submissions following [Community Submission Guide](./COMMUNITY_SUBMISSION_GUIDE.md) (current seed templates: `@community/flight-card`, `@community/ai-status-card`, `@community/metric-tile`).
- Expand independent Design Pack authoring using [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md) and `diffDesignPackTokens` tooling.
- Establish automated `monok stats` and manifest hash reporting in PR checks as the catalog scales beyond 113 manifests.

## Related Documentation

- [Component Catalog & Open Marketplace Roadmap](./COMPONENT_CATALOG.md)
- [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md)
- [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md)
- [Native Architecture](./NATIVE_ARCHITECTURE.md)
- [Community Submission Guide](./COMMUNITY_SUBMISSION_GUIDE.md)
- [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md)
