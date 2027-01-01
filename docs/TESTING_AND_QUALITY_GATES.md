# Testing & Quality Gates

This document summarizes Monok UI's automated verification gates, Vitest suites, static website smoke checks, and native macOS Tahoe Swift/Kotlin verification workflows.

## 1. Mechanical Verification Gates

Run the full mechanical matrix from the repository root with:

```powershell
pnpm run verify
```

`pnpm run verify` executes [`scripts/verify-all.ts`](../scripts/verify-all.ts), which aggregates the standalone checks below.

| Gate | Script | What It Enforces | Standalone Command |
| :--- | :--- | :--- | :--- |
| **`verify-agent-notes`** | [`scripts/verify-agent-notes.ts`](../scripts/verify-agent-notes.ts) | `.agents/notes/<lifecycle>/*.md` `Status:` header matches its folder (`proposed`, `implemented`, `rejected`, `archived`); non-empty `## Alternatives considered`; `implemented/` notes contain `## Decision` and omit `## Proposal`. | `pnpm exec tsx scripts/verify-agent-notes.ts` |
| **`verify-md-links`** | [`scripts/verify-md-links.ts`](../scripts/verify-md-links.ts) | All relative Markdown links in `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/**`, `.agents/**`, and `skills/**` resolve to existing files on disk (skipping fenced code blocks, inline code, and external URLs). | `pnpm exec tsx scripts/verify-md-links.ts` |
| **`verify-package-boundaries`** | [`scripts/verify-package-boundaries.ts`](../scripts/verify-package-boundaries.ts) | `packages/core/tsconfig.json` `compilerOptions.lib` is strictly `["ES2022"]`; zero `window`/`document`/`HTMLElement` globals or forbidden framework/design-pack imports in `@monok-ui/core`; zero closed design-language/preset unions in `core`/`tokens`; packages exporting CSS, WXSS, or WC `/register` entrypoints never set `"sideEffects": false`. | `pnpm exec tsx scripts/verify-package-boundaries.ts` |
| **`verify-token-contrast`** | [`scripts/verify-token-contrast.ts`](../scripts/verify-token-contrast.ts) | Normal-text color pairs across Design Pack token files meet WCAG AA contrast ratio (`>= 4.5:1`) using relative luminance math. | `pnpm exec tsx scripts/verify-token-contrast.ts` |
| **`verify-registry-exports`** | [`scripts/verify-registry-exports.ts`](../scripts/verify-registry-exports.ts) | Enforces three rules across `registry/manifests/*.manifest.json`: (1) `maturity: "preview"` matches the `ACCEPTED` list in its source (passed `packages/conformance` on that platform; everything else is `"experimental"`), (2) manifest version ranges match the versions in this repository, and (3) every `implementations[].package` reference resolves to a known workspace package, declares the referenced subpath in `exports`, and has a built artifact on disk. | `pnpm exec tsx scripts/verify-registry-exports.ts` |
| **`verify-manifest-hashes`** | [`scripts/verify-manifest-hashes.ts`](../scripts/verify-manifest-hashes.ts) | Every `files[].source` entry in `registry/manifests/*.manifest.json` resolves on disk and every declared `sha256` digest matches exact file contents. | `pnpm exec tsx scripts/verify-manifest-hashes.ts` |
| **`verify-adapter-invariants`** | [`scripts/verify-adapter-invariants.ts`](../scripts/verify-adapter-invariants.ts) | React `.tsx` modules declare `'use client';` (including `packages/adapters/src/react`), `Enter`/`Escape` handlers invoke `isImeComposing` (including `packages/adapters/src/{react,vue,angular}`), core machine projections (including called `build*`/`filter*`/`compute*`/`derive*` helpers) memoize arrays via `cachedKey`/`last*Key`, and Web adapter inline styles avoid physical left/right properties. | `pnpm exec tsx scripts/verify-adapter-invariants.ts` |
| **`verify-works`** | [`scripts/verify-works.ts`](../scripts/verify-works.ts) | Enforces work prefix isolation (CSS via PostCSS, Angular selectors, Swift/Kotlin declarations and Expo names), forbids cross-work and legacy package imports, and rejects hand-drawn icons (with `monok-graphic: <reason>` escape hatch). | `pnpm exec tsx scripts/verify-works.ts` |

## 2. Vitest Suites

Monorepo test scripts defined in `package.json`:

| Scope | Command | Packages Covered |
| :--- | :--- | :--- |
| **Conformance** | `pnpm run test:conformance` | `@monok-ui/conformance` (behavior contracts, keyboard/focus/IME invariants, cross-platform acceptance parity) |
| **Marketplace** | `pnpm run test:marketplace` | `@monok-ui/registry-schema`, `@monok-ui/cli`, `@monok-ui/mcp` |
| **Platforms** | `pnpm run test:platforms` | `@monok-ui/wc` (`happy-dom`), `@monok-ui/mp` (zero-DOM ES2022), `@monok-ui/rn-native` |
| **Full Matrix** | `pnpm test` | Runs `test:conformance`, `test:marketplace`, and `test:platforms` sequentially |

Useful targeted commands:

```powershell
pnpm --filter @monok-ui/wc run build; pnpm --filter @monok-ui/wc run test
pnpm --filter @monok-ui/mp run build; pnpm --filter @monok-ui/mp run test
pnpm --filter @monok-ui/conformance run test
```

## 3. Website Smoke Check & Static Policy

Run both checks after modifying `website/**` or linked example galleries:

```powershell
node --check website/app.js
node website/smoke-check.mjs
```

[`website/smoke-check.mjs`](../website/smoke-check.mjs) validates:

- Required files (`index.html`, `app.js`, `styles.css`, `README.md`) and `app.js` syntax via `node --check`.
- Relative `href` / `src` assets in `website/index.html`, `examples/editorial-and-glass-gallery.html`, and `examples/interop/vanilla-html-example.html` exist on disk.
- `REGISTRY_INDEX_URL` in `website/app.js`, `registry/index.json` validity, and every manifest path referenced by the index.
- Zero `backdrop-filter` declarations, zero physical `margin/padding/border-left/right` box properties, and presence of `@media (forced-colors: active)` fallback rules in `website/styles.css`.
- Zero `innerHTML` / `outerHTML` assignments in `website/app.js`, plus keyboard `/` search focus, `Escape` clear/blur, and persisted `document.documentElement.dir` RTL handling.
- Presence of category pills, maturity pills, stats counters, verification tier legend, `#live-galleries` links (including `../examples/flagship-app.html`), and the `LTR / RTL` segmented direction toggle.

## 4. macOS Tahoe Swift & Kotlin Verification Workflows

Shared pure-native services live under `native/ios/Sources/MonokNativeCore/` and `native/android/src/main/kotlin/monok/`. See [Native Architecture](./NATIVE_ARCHITECTURE.md) and [Physical Device Checklist](./PHYSICAL_DEVICE_CHECKLIST.md) for full graduation criteria.

### iOS (`MonokNativeCore` on macOS Tahoe)

Verified host baseline: macOS Tahoe `26.7.2` (`x86_64`), `Swift 6.3.3`, `Xcode 26.6`, `iPhoneSimulator26.5.sdk`.

```bash
cd native/ios
swift test
xcodebuild -scheme MonokNativeCore -destination 'generic/platform=iOS Simulator' build
```

- `swift test` covers unit tests for `MonokNativeCore` (30/30 passing, recorded in `registry/verifications/native-services.swift-ios.json`).
- `xcodebuild` verifies universal `arm64 + x86_64` simulator compilation.

### Android (Pure Kotlin JVM Smoke Check)

Because the macOS Tahoe host lacks nested virtualization (`kern.hv_support = 0`), Android compilation and logic tests run via pure `kotlinc` + JVM smoke harness:

```bash
kotlinc -jvm-target 17 -Werror -cp "$ANDROID_SDK/platforms/android-36/android.jar" -d "$OUT" ...
java -cp "$OUT:$KOTLIN_STDLIB:$ANDROID_SDK/platforms/android-36/android.jar" monok.core.MonokNativeCoreJvmSmokeKt
```

- Compiles with `-Werror` against `android-36/android.jar`.
- `monok.core.MonokNativeCoreJvmSmokeKt` runs pure JVM assertions (173/173 on Tahoe JDK 17, recorded in `registry/verifications/native-services.kotlin-android.json`).

### Pending Graduation Evidence

Only entries listed in `ACCEPTED` in [`scripts/verify-registry-exports.ts`](../scripts/verify-registry-exports.ts) are `preview` today (on their listed platforms). Everything else is `experimental`, including `@monok/native-services` and the WeChat builds of the uni-app components (`uni-app/mp-weixin-webview`, because nobody has run them in WeChat). **uni-app** and **Web Components** are paused (no new work).

Items required before promoting `preview` targets to `stable` (or `experimental` targets to `preview` where noted):

- Physical iPhone/iPad Taptic Engine, popover anchoring, VoiceOver, and RTL checks.
- Full Android Gradle build with `@monok-ui/rn-native` and physical/emulator `HapticFeedbackConstants` + TalkBack checks.
- HBuilderX UTS compilation (`utssdk/app-ios/index.uts`, `utssdk/app-android/index.uts`) and WeChat DevTools `<page-container>` + WXSS audit (required before `uni-app/mp-weixin-webview` can leave `experimental`).

See [Migration & Integration](./MIGRATION_AND_INTEGRATION.md) for framework-specific setup, RTL, forced-colors, and mobile WebView guidance.
