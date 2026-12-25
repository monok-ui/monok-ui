# OSS Benchmark — Wave 38: AngleSlider, GridList & KeepAwake

Date: `2026-12-26`
Issue: `MUI-P-192`

## Already Present (Avoided Duplication)

Before proposing new core machines, verified `packages/core/src/machines/` already contains:
- `tour.ts`, `signature.ts`, `splitter.ts`, `tree-view.ts`, `transfer.ts`, `mentions.ts`, `floating-bubble.ts`, `viewport.ts`.

## 1. Ark UI `AngleSlider` → `packages/core/src/machines/angle-slider.ts`

- **Source**: [Ark UI Angle Slider](https://ark-ui.com/docs/components/angle-slider) (Zag.js state machine)
- **Adopted anatomy & contract**:
  - Value mapped to degrees (`min = 0`, `max = 360`, default `wrap = true` for circular bearing dials) plus `--mk-angle` CSS variable (`${value}deg`).
  - Standard slider ARIA semantics (`role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`).
  - Pure geometric helper `pointerAngleFromCenter(dx, dy)` using clockwise 12-o'clock = `0°` (`atan2(dx, -dy)` normalized into `[0, 360)`).
  - Keyboard: `ArrowRight`/`ArrowUp` (`+step`), `ArrowLeft`/`ArrowDown` (`-step`), `Shift+Arrow` (`10×step`), `PageUp`/`PageDown` (`±largeStep`, default `45°`), `Home`/`End`.
  - Defensive hardening: `NaN`/`Infinity` inputs ignored or clamped cleanly; `disabled`/`readOnly` guards.

## 2. React Aria `GridList` → `packages/core/src/machines/grid-list.ts`

- **Source**: [React Aria GridList](https://react-spectrum.adobe.com/react-aria/GridList.html)
- **Why distinct from `select` / `virtual-list` / `table-sort`**:
  - Optimized for interactive row lists containing nested focusable controls (checkboxes, action menus, links, drag handles) via `keyboardNavigationBehavior: 'arrow' | 'tab'` and `innerFocusActive`.
- **Adopted contract**:
  - `selectionMode: 'none' | 'single' | 'multiple'`.
  - `ArrowDown`/`ArrowUp`/`Home`/`End`/`PageUp`/`PageDown` skipping disabled items.
  - `Shift+Arrow` anchor-based range selection and `Ctrl/Cmd+A` select-all (skipping disabled items).
  - Wrap-around typeahead prefix matching on `textValue` with injectable clock.
  - `setItems()` prunes deleted IDs from `focusedId`, `anchorId`, and `selectedIds` so stale state never leaks.

## 3. Expo `expo-keep-awake` → `MonokKeepAwakeService.{swift,kt}` (14th Native Module)

- **Sources**:
  - [Expo KeepAwake](https://docs.expo.dev/versions/latest/sdk/keep-awake/)
  - [Android WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON](https://developer.android.com/develop/background-work/background-tasks/awake/screen-on)
  - iOS `UIApplication.shared.isIdleTimerDisabled`
- **Design improvement over raw boolean toggles**:
  - Tag-based ref-counted lease manager (`activate(tag)`, `deactivate(tag)`, `releaseAll()`, `snapshot()`).
  - Prevents the multi-screen bug where Screen A unmounting clears `isIdleTimerDisabled` / `FLAG_KEEP_SCREEN_ON` while Screen B (video player, navigation, QR ticket display) still holds an active lease.
  - Blank/whitespace tags normalize to `"default"`; duplicate `activate("video")` is idempotent; deactivating unknown tags is a safe no-op.
  - Pure Swift/Kotlin lease logic tested directly in `swift test` and JDK 17 JVM smoke without UIKit/Android runtime dependencies.
  - Zero RN/UTS/AndroidX imports inside `MonokNativeCore`.
