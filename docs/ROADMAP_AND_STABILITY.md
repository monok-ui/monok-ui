# Roadmap & Stability Policy

This document describes Monok UI's transparent maturity lifecycle, current platform verification status across Web, React Native, uni-app/Mini-Programs, iOS, Android, and Light DOM Web Components, and concrete next milestones toward `stable` releases.

## 1. Maturity Lifecycle

Every implementation entry in `registry/manifests/*.manifest.json` declares an explicit per-target maturity level:

```text
experimental  ->  preview  ->  stable  ->  deprecated
```

| Stage | Meaning | Promotion Criteria |
| :--- | :--- | :--- |
| **`experimental`** | Default stage for any target that has not passed the acceptance suite in `packages/conformance` on that platform (for example, unverified in WeChat or pending acceptance tests). | Passes package build, typecheck, and mechanical gates (`pnpm run verify`). |
| **`preview`** | The component passed the acceptance suite in `packages/conformance` on that platform. Enforced by `verify-registry-exports` using the `ACCEPTED` list in `scripts/verify-registry-exports.ts`. | Added to `ACCEPTED` in `scripts/verify-registry-exports.ts` after passing `packages/conformance` on that platform. |
| **`stable`** | Production-hardened target with documented breaking-change policy and real-device/runtime sign-off. | Completes every relevant item in [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md), including screen-reader passes, real-device haptics/gestures, and full native toolchain CI. |
| **`deprecated`** | Retained temporarily for migration with an explicit replacement or sunset note; receives critical fixes only. | Announced in release notes with migration path documented in [Migration & Integration](./MIGRATION_AND_INTEGRATION.md). |

> **Transparency rule**: Monok UI does **not** label any target `preview` unless it passed the acceptance suite in `packages/conformance` on that platform, and does **not** label any target `stable` until physical hardware, DevTools, and native CI evidence are recorded in `registry/verifications/`.

## 2. Current Platform Matrix Status

Run `monok stats` for current artifact, target, and maturity counts (see [`registry/index.json`](../registry/index.json)). No package is published on npm yet, and no target is `stable` today.

Twelve components are `preview` today on `react/web`, `vue/web`, `angular/web`, `react-native/ios`, `react-native/android`, and `uni-app/h5`: `Button`, `Input`, `Checkbox`, `Switch`, `Select`, `Combobox`, `DropdownMenu`, `Popover`, `Tooltip`, `Dialog`, `Tabs`, `Toast`. Six of them are also `preview` as Web Components (`wc/web`): `Button`, `Checkbox`, `Switch`, `Tooltip`, `Dialog`, `Tabs`. Everything else is `experimental`, including all `@community/*` templates, Design Packs, `@monok/native-services`, and the WeChat builds of the uni-app components (`uni-app/mp-weixin-webview`, because nobody has run them in WeChat).

| Platform / Runtime | Package / Location | Current State | Verified Today | Pending for `stable` |
| :--- | :--- | :--- | :--- | :--- |
| **Web (React)** | `@monok-ui/react` | `preview` for the twelve accepted components; all others `experimental`. | Build, behavior conformance, IME/ARIA guards, RTL logical inline styles (Gate 7). | Cross-browser visual pass (Safari/Firefox/Edge HCM) & keyboard/screen-reader sign-off. |
| **Web (Vue 3)** | `@monok-ui/vue` | `preview` for the twelve accepted components; all others `experimental`. | Core parity builds, conformance tests, RTL & accessibility contracts. | Live NVDA/VoiceOver pass & cross-browser motion verification. |
| **Web (Angular Signals)** | `@monok-ui/angular` | `preview` for the twelve accepted components; all others `experimental`. | Signal-based adapters and registry manifest coverage (deterministic SSR IDs + `ngOnDestroy`). | Hydration SSR runtime smoke suite & TalkBack/VoiceOver pass. |
| **Web (CSS & Design Packs)** | `design-packs/*` | `experimental` (`@monok/sculpted-solid-pack`, `@monok/editorial-pack`, `@monok/liquid-glass-pack`). | WCAG 2.1 AA contrast (`verify-token-contrast.ts`), zero `backdrop-filter` in Sculpted Solid & Editorial, optical fallback in Liquid Glass. | Windows High Contrast Mode visual pass & reduced-transparency browser sweep. |
| **Web Components (Tier-2 Light DOM)** | [`@monok-ui/wc`](../packages/wc/README.md) | `preview` for `Button`, `Checkbox`, `Switch`, `Tooltip`, `Dialog`, `Tabs`; `@monok/wc-primitives` is `experimental`. | `happy-dom` unit suite, SSR-safe `SafeHTMLElement`, disconnected `attributeChangedCallback` guards, `"sideEffects"` preserved, standalone HTML interop demos. | Browser interop smoke tests inside Svelte 5, SolidJS, and Astro build pipelines. |
| **React Native (iOS / Android Fabric)** | `@monok-ui/react-native`, `@monok-ui/rn-native` | `preview` for the twelve accepted components on `react-native/ios` and `react-native/android`; all others `experimental`. | JS/TS contract parity, mock bridge unit tests, Expo module typings. | Physical iPhone/iPad & Android device testing (`Taptic Engine`, `HapticFeedbackConstants`, popover anchors, Dynamic Type / `fontScale`). |
| **uni-app & Mini-Programs** | [`@monok-ui/mp`](../packages/mp/README.md) | `preview` on `uni-app/h5` for the twelve accepted components; `uni-app/mp-weixin-webview` is `experimental` because nobody has run it in WeChat; `@monok/uni-app-sfc` is `experimental`. | Pure zero-DOM ES2022 Vitest suite, WXSS compilation. | WeChat DevTools `<page-container>` audit, HBuilderX UTS build (`app-ios`/`app-android`), real WeChat WebView scroll-lock & IME testing. |
| **Native iOS (`MonokNativeCore`)** | `native/ios` | `experimental` (`@monok/native-services`). | `swift test` (39/39 warning-free Swift 6) + `xcodebuild` `generic/platform=iOS Simulator` `BUILD SUCCEEDED` on macOS Tahoe (`Swift 6.3.3`, `Xcode 26.6`), recorded in `registry/verifications/native-services.swift-ios.json`. | Physical iPhone/iPad VoiceOver, Taptic Engine, iPad popover anchor, and swipe-to-dismiss verification. |
| **Native Android (`MonokNativeCore`)** | `native/android` | `experimental` (`@monok/native-services`). | `kotlinc -jvm-target 17 -Werror` against `android-36` + 224/224 JVM smoke checks (`MonokNativeCoreJvmSmokeKt`), recorded in `registry/verifications/native-services.kotlin-android.json`. | Full Gradle build with Expo module linking, API 26–36 emulator/device run, and TalkBack pass. |

See [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md) for the mechanical verification gates enforced by `pnpm run verify`, and [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md) for graduation evidence details.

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
- Grow external `@community/*` submissions following [Community Submission Guide](./COMMUNITY_SUBMISSION_GUIDE.md) (examples include `@community/flight-card`, `@community/ai-status-card`, and `@community/metric-tile`).
- Expand independent Design Pack authoring using [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md) and `diffDesignPackTokens` tooling.
- Publish packages to npm once ready (no package is on npm yet) and establish automated `monok stats` and manifest hash reporting in PR checks.

## Related Documentation

- [Component Catalog & Open Marketplace Roadmap](./COMPONENT_CATALOG.md)
- [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md)
- [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md)
- [Native Architecture](./NATIVE_ARCHITECTURE.md)
- [Community Submission Guide](./COMMUNITY_SUBMISSION_GUIDE.md)
- [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md)
