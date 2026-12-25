# Wave 14 OSS Benchmark: RTL Logical CSS, Forced-Colors (HCM), Mobile WebView & Accessibility Polish

- **Date**: 2026-12-26
- **Issue**: `MUI-P-049`
- **Referenced Projects**: Base UI (MUI), Ark UI (Zag.js), HeroUI (React Aria), Radix Themes, daisyUI 5, Skeleton UI, Konsta UI

## Key Findings

1. **Logical CSS Properties for RTL (`Base UI`, `Ark UI`, `HeroUI`)**
   - Physical properties (`margin-left`, `padding-right`, `left`, `right`, `border-left`) break Arabic/Hebrew/Persian `dir="rtl"` layouts.
   - Standard practice is replacing directional spacing, positioning, and borders with logical equivalents (`margin-inline-start`/`end`, `padding-inline-start`/`end`, `inset-inline-start`/`end`, `border-inline-start`/`end`, `text-align: start`).
   - ArrowLeft/ArrowRight keyboard navigation on horizontal controls (e.g., `Carousel`) should respect computed RTL direction where applicable.

2. **Windows High Contrast / Forced Colors Mode (`@media (forced-colors: active)`)**
   - OS High Contrast Mode strips custom `background-color` and `box-shadow` focus rings/elevations.
   - Unstyled primitives (`Base UI`, `Ark UI`) leave this to the styling layer — meaning **Design Packs** must explicitly ship `@media (forced-colors: active)` rules using CSS system colors (`Canvas`, `CanvasText`, `Highlight`, `HighlightText`, `ButtonText`, `GrayText`).
   - Optical glass packs (`Liquid Glass`) must additionally disable `backdrop-filter: none` under `forced-colors: active`.

3. **Mobile WebView & Hybrid App Polish (`Konsta UI`, `daisyUI 5`, `Skeleton UI`, `Radix Themes`)**
   - Desktop-first web kits (`Radix Themes`, `daisyUI 5`) leave WebView artifacts unmitigated: `-webkit-tap-highlight-color` flashes, 300ms/double-tap zoom jitter without `touch-action: manipulation`, fixed bottom bars colliding with iOS home indicators without `env(safe-area-inset-bottom)`, and `100vh` jump under virtual keyboards where `100dvh` should be used.
   - `Konsta UI` highlights how pairing hairline borders, safe-area padding, and clean active states bridges WebView vs native feel.

4. **Missing Core Polish Verified Against Monok UI**
   - `Sculpted Solid`, `Editorial`, and `Liquid Glass` all need a systematic **RTL logical CSS + `forced-colors: active` + mobile WebView** pass.
   - **Multi-author marketplace proof**: `registry/sources/` currently has only 1 author template (`solid-button` / `flight-card`); adding `@community/ai-status-card` with SHA-256 verification and CLI tamper tests validates the open-contribution pipeline end-to-end.
   - **Pure Kotlin JVM hex rotation**: `android.graphics.Color.parseColor` is a stub in `android-36/android.jar` on JVM — extracting pure `toAndroidArgbHex(hex)` unlocks live JDK 17 testing on Tahoe for `#RGB`, `#RRGGBB`, and `#RRGGBBAA -> #AARRGGBB`.

## Wave 14 Action Allocation

| Issue | Owner | Deliverable |
| :--- | :--- | :--- |
| `MUI-P-049` | Parent | This benchmark record |
| `MUI-P-050` | Parent | `Sculpted Solid` RTL logical CSS + `forced-colors: active` + mobile WebView polish + conformance test |
| `MUI-P-051` | Parent | Pure Kotlin `toAndroidArgbHex` helper + live Tahoe JDK 17 JVM assertions |
| `MUI-P-052` | Parent | `@community/ai-status-card` 2nd independent source template + SHA-256 verification + CLI test |
| `MUI-P-053` | Parent | Flagship runnable app showcase (`examples/flagship-app.html`) with live LTR/RTL, preset & mode switches |
| `MUI-H-021` | Helium | `Editorial` RTL + `forced-colors: active` + `carousel`/`timeline`/`code-block` CSS |
| `MUI-H-022` | Helium | `Liquid Glass` RTL + `forced-colors: active` + `carousel`/`avatar-group` optical CSS |
| `MUI-H-023` | Helium | `@monok-ui/wc` +4 elements (`carousel`, `timeline`, `code-block`, `password-input` → 22 WC) |
| `MUI-H-024` | Helium | `@monok-ui/mp` pure `date-range.ts` + 5 easycom SFCs (→ 25 SFCs) |
| `MUI-H-025` | Helium | `packages/styles/README.md`, `packages/dom/README.md`, `docs/MIGRATION_AND_INTEGRATION.md` |
