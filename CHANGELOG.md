# Changelog

All notable changes to **Monok UI** are recorded here chronologically.

## Unreleased (2026-12-26)

### Wave 32 + Wave 33a Bug Fixes (`MUI-P-148..157`, `MUI-H-056..060`)
- **TimeField, Callout & DataList (`@monok-ui/core` → 70 named subpaths / 71 exports)**: Added React Aria-style segmented `time-field` (`HH:mm[:ss]`, RTL arrow traversal, spin wrap, 2-digit entry) and Radix Themes-style `callout` (tone → `role`/`aria-live`), React/Vue/Angular `wave32` (`Callout`, `DataList`, `TimeField`; Angular → **35 standalone components / 31 registry targets**), Sculpted Solid `wave32.css` (**26** CSS modules), `examples/flagship-app.html` Wave 30–32 showcase, explicit `wave*` subpath exports in Angular (+10) & RN (+6), and refreshed `docs/COMPONENT_CATALOG.md`.
- **6 Core Edge-Case Bug Fixes (`MUI-P-157`)**: Fixed `time-field` malformed `SET_VALUE` & hidden `second` mutation after `includeSeconds` toggle, `avatar` `maxChars: NaN`, `pull-refresh` `NaN`/`Infinity` options, `tag-input` empty delimiter regex & duplicate single-occurrence removal, `hover-card` `NaN` delays, and `breadcrumbs` `NaN` collapse counts (`goal-w33-core-bugfixes.test.ts` **6/6**).
- **Helium Platforms & Website (`MUI-H-056..060`)**: **`@monok-ui/wc` reached 40 Light DOM elements milestone (`57/57`)** (`read-more`, `password-strength`), `@monok-ui/mp` reached **54 easycom SFCs (`23/23`)** with `password-strength.ts`, `Editorial` reached **22 zero-blur CSS modules**, `Liquid Glass` reached **21 optical modules**, `examples/interop/readmore-password-demo.html`, and `website/` `#trust-ribbon` + updated `#pack-compare-strip` (**245 smoke checks**).
- **Verified Totals**: **115 MIT manifests**, **267 target impls** (`243 preview`, `24 experimental`), **253 verified exports**, **270 Vitest tests (46 files)**, **245 website checks**, **7 mechanical gates ALL PASS** (`agent-notes: 6`, `md-links: 124`, `package-boundaries: 164`, `token-contrast: 72`, `registry-exports: 253`, `manifest-hashes: 43`, `adapter-invariants: 176`).

### Waves 30–31 (`6c31352` / `02c6f04`)
- **Mobile Scroll, ReadMore & PasswordStrength (`@monok-ui/core` → 68 named subpaths / 69 exports)**: Added `password-strength` (common-password cap, projecting directly into WHATWG `Meter`) and `pull-refresh` FSM (rubber-band damping), plus React/Vue/Angular/RN `wave30` (`ReadMore`, `PasswordStrengthMeter`, `BackTop`; Angular → **33 standalone components** / **30** registry targets).
- **Deep Finite-Number, Hex & WCAG Audit Fixes**: Aligned `color.ts` sRGB threshold from `0.03928` → WCAG 2.1 `0.04045`; guarded `formatHexColor`, `virtual-list`, `carousel`, `countdown`, `floating-bubble`, `mentions` cursor, and `file-upload` (`NaN`/negative size + duplicate `file.id`); made `tokens/contrast.ts` throw loudly on malformed hex strings (`#zzzzzz`).
- **Skills, Defensive Patterns & Starter Sync**: Refreshed `skills/monok-author` (7 gates + helper memoization + `MonokShareService`), `skills/monok-use`, `docs/TESTING_AND_QUALITY_GATES.md`, `docs/defensive-patterns/README.md` (Section 8 Wave 22–31 gotchas), and both starter blueprints.
- **Helium Platforms & Website (`MUI-H-051..055`)**: `@monok-ui/mp` hit **50 easycom SFCs milestone (`19/19`)** with `relative-time.ts`, `@monok-ui/wc` reached **38 elements (`52/52`)** (`fieldset`, `reorder-list`), `Editorial` hit **20 zero-blur CSS modules milestone**, `Liquid Glass` reached **19 optical modules**, `examples/interop/reorder-and-fieldset-demo.html`, and `website/` `#pack-compare-strip` (**227 smoke checks**).
- **Verified Totals**: **113 MIT manifests**, **262 target impls** (`238 preview`, `24 experimental`), **248 verified exports**, **252 Vitest tests (44 files)**, **227 website checks**, **7 mechanical gates ALL PASS**.

### Waves 28–29 (`3f15cb7` / `24fadad`)
- **Race-Free Async Validation & Hermes-Safe Utilities (`@monok-ui/core` → 66 named subpaths / 67 exports)**: Added `async-validator` (debounce + `AbortController` + `AbortError` suppression + monotonic `seq` race guard), `relative-time` (`Intl.RelativeTimeFormat` + `en-US`/`zh-CN`/`ar` pure-JS fallback), and `avatar` (Unicode/CJK initials + 8/8 WCAG 2.1 AA badge tones `5.02:1`–`7.90:1`).
- **9th Shared Native Core Module (`MonokShareService`) + RN/UTS Parity (Tahoe Verified)**: Added pure Swift/Kotlin `MonokShareService` (`http`/`https` allowlist, iPad popover anchor), wired `presentShare` into `@monok-ui/rn-native` (JS/Swift/Kotlin, **6/6** tests) and all 5 `monok-native-services` UTS files (`app-ios`, `app-android`, `mp-weixin`, `web`), verified live on macOS Tahoe (**10/10** `swift test`, Simulator `BUILD SUCCEEDED`, `kotlinc android-36 -Werror`, **32/32** JDK 17 JVM assertions), refreshed SHA-256 digests, and updated `docs/NATIVE_ARCHITECTURE.md`.
- **4th Independent Community Template & Gate 7 Hardening**: Added `@community/activity-feed-item` (React/Vue + zero-blur logical CSS + SHA-256 hashes, **43/43** Gate 6 checks) and upgraded Gate 7 (`verify-adapter-invariants.ts`) to inspect helper functions called inside `project`/`projectSnapshot` (**164/164 PASS**).
- **Helium Platforms & Website (`MUI-H-046..050`)**: `Editorial` **18** zero-blur CSS modules, `Liquid Glass` **17** optical modules, `@monok-ui/wc` **36 elements (47/47)** (`breadcrumbs`, `tag-input`), `@monok-ui/mp` `tag-input.ts` + **46 easycom SFCs (16/16)**, `examples/interop/breadcrumbs-tags-demo.html`, and `website/` Copy AI Context button (**207 smoke checks**).
- **Verified Totals**: **111 MIT manifests** (**100 `react/web` targets milestone!**), **255 target impls** (`231 preview`, `24 experimental`), **241 verified exports**, **43 hashed source files**, **236 Vitest tests (42 files)**, **207 website checks**, **7 mechanical gates ALL PASS**.

### Waves 25–27 (`2ffd617` / `4a528d6`)
- **Toast Promise/Dedupe & Core Contracts (`@monok-ui/core` → 63 named subpaths / 64 exports)**: Hardened `toast.ts` (`UPDATE`, `dedupe`, `count`, `enqueuePromiseToast`); added `breadcrumbs` (overflow ellipsis + `aria-current="page"`), `long-press` (scroll-drift `maxMovePx` cancellation), and `tag-input` (paste/delimiter tokenization, case-insensitive dedupe, `maxTags`).
- **Finite-Number & Memoization Bug Fixes**: Fixed `NaN`/`Infinity` leaks in `slider.ts`, `stepper.ts` (`-Infinity` fallback), `rating.ts`, and `pagination.ts`; memoized `pagination.tokens` and `command.filteredItems` via `cachedKey` for strict React 19 `useSyncExternalStore` stability (`goal-w27-finite-and-pagination-memo.test.ts`).
- **Adapters & Official `wave26.css`**: Shipped React/Vue/Angular/RN `wave25` (`Breadcrumbs`, `Fieldset`, `TagInput`, RN `Meter` & `Breadcrumbs`, Angular → **32 standalone components**); added `design-packs/sculpted-solid/src/styles/wave26.css` (**25** modules, `scrollbar-gutter: stable`, `field-sizing: content`, `prefers-contrast: more`, stripping unsupported `@media` blocks from MP WXSS); upgraded `examples/flagship-app.html`.
- **Ranked Search (`@monok-ui/mcp` & `@monok-ui/cli`)**: Added exact/prefix/slug/contract/summary relevance ranking to both MCP `search_components` and CLI `monok search`.
- **Helium Platforms & Website (`MUI-H-041..045`)**: `Editorial` **16** zero-blur CSS modules, `Liquid Glass` **15** optical modules, `@monok-ui/wc` **34 elements (43/43)** (`meter`, `toolbar`), `@monok-ui/mp` `pagination.ts` + **42 easycom SFCs (13/13)**, `website/` `EN / 中文 / العربية` locale switcher + auto-RTL + ranked search (**192 smoke checks**), and `examples/interop/toolbar-meter-demo.html`.
- **Verified Totals**: **108 MIT manifests**, **250 target impls** (`226 preview`, `24 experimental`), **238 verified exports**, **222 Vitest tests (40 files)**, **192 website checks**, **7 mechanical gates ALL PASS** (`adapter-invariants` 161/161).

### Waves 22–24 (`2377d90` / `7deeecb`)
- **Zero-DOM Pipeline & Primitives (`@monok-ui/core` → 60 named subpaths / 61 exports)**: Added `table-sort` (nulls-last stable sort + pagination), `positioner` (collision flip, viewport clamp, RTL mirroring), `search-rank`, `i18n` (`en-US` / `zh-CN` / `ar` + RTL language detection + overrides), `meter` (WHATWG HTML `<meter>` optimum/low/high algorithm), `reorder` (WCAG 2.5.7 keyboard pickup/arrow/drop/Escape-revert + symmetric single-pointer `MOVE_ITEM` buttons), and `toolbar` (WAI-ARIA APG roving tabindex, RTL arrow mirroring, ToggleGroup modes).
- **Cross-Framework Adapters**: Added `wave22` (`SortableDataTable` across React/Vue/Angular) and `wave24` (`MonokI18nProvider` / `provideMonokI18n`, `Meter`, `Toolbar`, `ReorderableList` across React/Vue + `MkMeterComponent` / `MkToolbarComponent` in Angular → **30 standalone components**).
- **Native Verification Integrity**: Refreshed SHA-256 `integrity` digests on `registry/verifications/native-services.{swift-ios,kotlin-android}.json`.
- **Helium Platforms & Community UX (`MUI-H-036..040`)**: Added `examples/interop/wizard-and-errors-demo.html`, `website/` `@community/*` filter + `#shortcuts-modal` (`?` key) (**179 smoke checks**), `@monok-ui/wc` **32 elements (39/39)** (`steps-bar`, `history-controls`), `@monok-ui/mp` `wizard.ts` + **38 SFCs (12/12)**, and [`docs/ROADMAP_AND_STABILITY.md`](./docs/ROADMAP_AND_STABILITY.md).
- **Verified Totals**: **105 MIT manifests**, **243 target impls** (`219 preview`, `24 experimental`), **231 verified exports**, **207 Vitest tests (38 files)**, **179 website checks**, **7 mechanical gates ALL PASS** (`adapter-invariants` 152/152).

### Waves 20–21 (`4cf6538` / `0bbf77b`)
- **Gate 7 Permanent Runtime Safety Invariants**: Added [`scripts/verify-adapter-invariants.ts`](./scripts/verify-adapter-invariants.ts) enforcing `'use client';`, `isImeComposing`, `cachedKey` projection memoization, and zero inline physical directional styles (**135/135 PASS**). Upgraded CI and quality docs to **7 gates**.
- **Deep Bug-Hunt Fixes**:
  - `pin-input.ts` & React `PinInput`: memoized `cells`, added `numericOnly` SMS OTP sanitization (`"Code: 123-456"` → `"123456"`), mid-code splice paste (`index`), duplicate `onComplete` suppression, and Safari `autocomplete="one-time-code"` multi-char `onChange` routing.
  - `combobox.ts`: memoized `filteredItems` and rejected disabled `HIGHLIGHT`.
  - Fixed 6 missing `isImeComposing` guards in `overlays.tsx`/`wave4.tsx` + `Alt+T` in `ToastViewport`; converted all remaining inline physical directional styles across React/Vue/Angular (`0` remaining) + RN `AvatarGroup` `marginStart` + React `Slider` `insetInlineStart`.
  - Aligned `packages/tokens/src/contrast.ts` sRGB threshold from `0.03928` to WCAG 2.1 `0.04045`.
  - Reused shared `copyTextToClipboard` inside React `CopyButton`.
- **SSR-Safe Hooks, Viewport & RN Wizard**: Added `@monok-ui/core/viewport` (**53** subpaths), `@monok-ui/dom/media`, React/Vue `useMediaQuery`/`useReducedMotion`/`useColorScheme`/`useForcedColors`/`useClipboard`, and RN `Wizard`; refreshed `skills/monok-author/SKILL.md`.
- **Helium Platforms & Authoring Guides**: `Editorial` reached **14** modules, `Liquid Glass` reached **13** optical modules, `@monok-ui/wc` reached **30 elements (36/36)**, `@monok-ui/mp` added `selection.ts` and reached **35 SFCs (11/11)**, and added `COMMUNITY_SUBMISSION_GUIDE.md` + `DESIGN_PACK_AUTHORING.md`.
- **Verified Totals**: **101 MIT manifests**, **231 target impls**, **219 verified exports**, **193 Vitest tests (35 files)**, **160 website checks**, **7 mechanical gates ALL PASS**.

### Waves 17–19 (`f2d16bd` / `6ef3c7e`)
- **Cross-Platform Hotkeys Engine**: Added zero-DOM `@monok-ui/core/hotkeys` (`Mod` → `Cmd`/`Ctrl`, IME guard, macOS `Meta` keyup-drop reset tracker), DOM `bindHotkeys`, and React/Vue/Angular `useHotkeys` / `KbdShortcut` parity (`goal-w17-hotkeys.test.ts` **6/6**).
- **Enterprise Forms, History & Selection**: Added zero-DOM `wizard`, `history`, `error-summary`, and `selection` contracts (**52** core subpaths), DOM GOV.UK focus recovery helpers, three-framework `MkErrorSummary`, and Sculpted Solid `wave18.css` (**24** CSS modules).
- **RN Native Bridge Parity**: Exposed `presentDatePicker` on Swift & Kotlin `MonokRnNativeModule` and added typed `presentNativeAlert` / `presentNativeDatePicker` safe-fallback JS helpers (`rn-native.test.ts` **5/5**).
- **100-Artifact Marketplace Milestone & 6th Mechanical Gate**: Added 3rd independent community template `@community/metric-tile`, CLI `monok stats [--json]` (`cli.test.ts` **10/10**), Gate 6 [`scripts/verify-manifest-hashes.ts`](./scripts/verify-manifest-hashes.ts) (**39/39**), and 5 missing first-party manifests (`@monok/sculpted-solid-pack`, `@monok/color-contract`, `@monok/radio-group-contract`, `@monok/tokens`, `@monok/presence`) → **100 MIT manifests**, **227 target impls**, **215 verified exports**.
- **Helium Platforms & Docs**: `@monok-ui/wc` reached **26 elements (31/31)**, `@monok-ui/mp` reached **30 easycom SFCs (10/10)** with `number-format.ts`, `website/` added live RTL toggle + `flagship-app.html` link (**159/159** smoke checks), and added `docs/TESTING_AND_QUALITY_GATES.md`. Repo-wide Vitest reached **180 tests across 33 files** with all 6 mechanical gates passing.

### Waves 14–16 (`f233fd1` / `04a6b83`)
- **RTL Logical CSS, Forced-Colors HCM & Mobile WebView**: Upgraded all 3 Design Packs (`Sculpted Solid` 23 CSS, `Editorial` 11 zero-blur CSS, `Liquid Glass` 11 optical CSS) to CSS logical properties, `@media (forced-colors: active)` system colors, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `env(safe-area-inset-bottom)`, and `100dvh`; added balanced `stripForcedColorsMedia` for MP WXSS.
- **Wave 15 Accessibility & Productivity Primitives**: Added zero-DOM `@monok-ui/core` modules (`editable`, `live-announcer`, `scroll-area`), SSR-safe `@monok-ui/dom` `announce()` ZWSP repeat toggle, and React / Vue / Angular / RN (`Editable`, `LiveRegion`) adapters + `EmptyState` configurable heading order.
- **Multi-Author Community Proof**: Added 2nd independent source template `@community/ai-status-card` (React/Vue + SHA-256 verification + CLI tamper rejection test); registry reached **90 MIT manifests**, **210 target impls**, **200 verified package exports**.
- **Native Cross-Platform Parity Bug Fixes (Tahoe Verified)**: Fixed Swift `MonokDatePickerService.swift` hardcoded `yyyy-MM-dd` in `.time`/`.datetime` modes (**9/9** `swift test` + universal Simulator `BUILD SUCCEEDED`); extracted pure Kotlin `toAndroidArgbHex` + added `TimePickerDialog` `.time` parity in `MonokDatePickerService.kt` (**26/26** JDK 17 `-Werror`).
- **Showcase, Starters, Tokens & Docs**: Added `examples/flagship-app.html` (live LTR/RTL), `examples/apps/{expo-rn-starter,uni-app-starter}`, `@monok-ui/tokens` `diffDesignPackTokens`, `docs/PHYSICAL_DEVICE_CHECKLIST.md`, `docs/MIGRATION_AND_INTEGRATION.md`, and `packages/{styles,dom}/README.md`.
- **Helium Platforms**: `@monok-ui/wc` expanded to **22 elements (26/26 tests)**; `@monok-ui/mp` added `date-range.ts` and expanded to **25 SFCs (9/9 tests)**; `website/smoke-check.mjs` passed **143/143 checks**. Repo-wide Vitest reached **161 tests across 30 files** with all 5 mechanical gates passing.

### Waves 10–13 (`2157f48` / `3c8a7a1`)
- Added **GitHub Actions CI** ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) covering Ubuntu full suite + 5 mechanical gates and macOS Swift tests.
- Added **`monok doctor`** CLI health check (`node-version`, `monok.json`, `registry/index.json`, `monok.lock`).
- Upgraded **`@monok-ui/mcp`** with `angular` enum, `maturity` filter, and 5th tool `compare_design_packs` (`mcp.test.ts` 8/8).
- Added real **UIKit `UIDatePicker` wheel presenter** in `MonokDatePickerService.swift` (`swift test` 8/8 + universal Simulator build) and **14 standalone Kotlin JVM runtime assertions** on Tahoe JDK 17.
- Fixed **`TreeView`** real DOM roving `.focus()`, **`Fab`** `Escape` dismissal, and stripped RN-only accessibility props in conformance DOM mocks (`conformance` 82/82 with zero warnings).
- Expanded **`@monok-ui/vue`** parity (`wave9-parity.ts`: `MkTreeView`, `MkCascader`, `MkTour`, `MkHoverCard`, `MkSearchBar`, `MkToggleGroup`, `MkDataTable`, `MkFloatingDock`, `MkTicketCard`, `MkActionSheet`, `MkVirtualList`, `MkMentionInput`).
- Refreshed official Agent Skills (`skills/monok-use`, `skills/monok-author`) and added `CONTRIBUTING.md` + `CHANGELOG.md`.

### Waves 7–9 (`541a3d6` / `6b41a36`)
- Expanded registry to **86 MIT manifests** (148 verified package exports) and introduced the **5th mechanical gate** [`scripts/verify-registry-exports.ts`](./scripts/verify-registry-exports.ts) (fixing 13 stale Phase 0 fixture paths).
- Added `TreeView`, `Carousel`, `Cascader`, `Tour`, `Transfer`, `Mentions`, `DateRange`, `NumberFlow`, `Descriptions`, `CodeBlock`, `AspectRatio`, `PasswordInput`, `Banner`, plus Angular 22-component parity and RN Wave 8 widgets.
- Added `MonokMediaPreviewService` & `MonokWheelPickerService` (Swift + Kotlin), fixed Expo bridge `NSNumber` anchor casting, and published SHA-256 Tahoe verification records.
- Added CLI `init`, `list`, `search --json`.
- Helium delivered 14 Light DOM WC elements (`@monok-ui/wc` 17/17), `examples/interop/` (Svelte 5 / SolidJS / Astro / Vanilla HTML), 15 easycom SFCs (`@monok-ui/mp` 7/7), website `/` shortcut & tier legend (129 smoke checks), and package READMEs.

### Waves 4–6 (`64f8b07` / `9aaddd6`)
- First live **Kotlin `kotlinc android-36 -Werror`** compilation on macOS Tahoe (fixed `FLAG_IGNORE_GLOBAL_SETTING` deprecation).
- Added `MonokAlertService.kt`, `MonokToastService.kt`, `MonokDatePickerService.{swift,kt}`.
- Expanded **`Editorial`** (8 CSS modules) and **`Liquid Glass`** (9 optical CSS modules with solid fallbacks).
- Added `CountDown`, `HoverCard`, `ContextMenu`, `FileUpload`, `FloatingBubble`, `Color`, `VirtualList`, `Splitter`, `Signature`, Angular +8 Signals components, RN +10 components incl. unified `ActionSheet`.

### Waves 1–3 (`60fe25a` / `f3f0cf6`)
- Established OSS benchmark research (`docs/research/`) and git-tracked issue tracker (`.agents/issues/`).
- Live macOS Tahoe **Swift 6.3.3 / Xcode 26.6** verification (fixed `presentationController.delegate` ordering in `MonokActionSheetService.swift`).
- Added global CJK IME composition guards (`isImeComposing`), Sonner-grade Toast polish, real DOM roving `.focus()` sync in `Tabs`/`Accordion`/`SegmentedControl`, and `SheetSnap`/`Menu`/`Combobox`/`Calendar`/AI v2/consumer mobile suites.
