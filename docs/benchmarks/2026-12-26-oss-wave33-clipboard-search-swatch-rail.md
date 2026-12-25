# OSS Benchmark — Wave 33 (Clipboard, SearchField, ColorSwatchPicker, NavigationRail)

- **Date:** 2026-12-26
- **Issue:** `MUI-P-156`
- **Scope check:** Zero charts/data-viz, zero rich-text editors, zero `backdrop-filter` defaults.

## Primary Sources Reviewed

1. **Expo Clipboard (`expo-clipboard`), Android 13 `ClipboardManager`, iOS 16+ `UIPasteboard`**
   - Android 13 introduced `ClipDescription.EXTRA_IS_SENSITIVE` to mask floating clipboard preview overlays for passwords, OTPs, and API tokens.
   - iOS 16+ triggers prominent permission banners when apps read `UIPasteboard.general.string` automatically; silent checks (`hasStrings`) avoid the prompt, and `UIPasteboard.setItems(_:options:)` supports `.localOnly` (skip Universal Clipboard sync) and `.expirationDate` (auto-clear secrets).
   - **Monok UI decision (`MUI-P-159`):** Add 10th shared zero-RN/UTS native module `MonokClipboardService.{swift,kt}` with payload size guard (1 MiB UTF-8 max), finite positive expiration validation, `isSensitive`/`localOnly` flags, and silent `hasString()`. Wire into `@monok-ui/rn-native` and all 5 `monok-native-services` UTS targets, live-verified on Tahoe VM.

2. **React Aria Components (`SearchField`, `ColorSwatch`, `ColorSwatchPicker`)**
   - `SearchField`: native `type="search"` semantics, `Escape` clears current query, `Enter` submits (guarded against IME composition), clean clear trigger visibility.
   - `ColorSwatchPicker`: accessible color labels (never rely on visual fill alone), composite roving keyboard grid (`ArrowLeft/Right/Up/Down`, `Home`, `End`, RTL-mirrored horizontal traversal), hex normalization reusing `@monok-ui/core/color`.
   - **Monok UI decision (`MUI-P-158`):** Add zero-DOM `search-field.ts` and `color-swatch.ts` machines with memoized snapshot arrays for Gate 7 compliance.

3. **Material 3 `NavigationRail` / SwiftUI `NavigationSplitView`**
   - Adaptive navigation switches cleanly across viewport width classes: `compact` (`< 600px`) bottom bar, `medium` (`600–1023px`) collapsed rail, `expanded` (`>= 1024px`) labeled sidebar.
   - **Monok UI decision (`MUI-P-158`):** Add zero-DOM `navigation-rail.ts` adaptive layout FSM (`compact` / `medium` / `expanded` + `toggleExpanded` override + roving destination navigation).

4. **Open Marketplace Governance (Independent Multi-Author Template)**
   - **Monok UI decision (`MUI-P-160`):** Ship 5th independent `@community/*` source template (`@community/changelog-entry`, MIT, React/Vue, zero core coupling, logical CSS, `forced-colors: active`, SHA-256 verified by Gate 6).
