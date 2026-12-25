# Changelog

All notable changes to **Monok UI** are recorded here chronologically.

## Unreleased (2026-12-26)

### Waves 10–12 (`MUI-P-036..044`, `MUI-H-016..020`)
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
