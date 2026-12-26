# OSS Benchmark — Wave 42: Screen Brightness, IdleTimer & SplitButton

Date: `2026-12-26`
Issue: `MUI-P-213`

## 1. `expo-brightness` → `MonokBrightnessService.{swift,kt}` (17th Native Module)

- **Sources**:
  - [Expo Brightness](https://docs.expo.dev/versions/latest/sdk/brightness/)
  - iOS `window?.screen ?? UIScreen.main` `.brightness` (requires manual snapshot/restore within app lifecycle)
  - Android `WindowManager.LayoutParams.screenBrightness` (`BRIGHTNESS_OVERRIDE_NONE` = `-1.0f` restores system setting)
- **Design contract**:
  - Pure clamped `0.0..1.0` lease manager (`saveAndSet(level)`, `restore()`, `snapshot()`), rejecting `NaN`/`Infinity` inputs cleanly and keeping the *original* baseline brightness across repeated `saveAndSet()` calls so QR/ticket boosts never strand the screen at 100%.

## 2. Session Idle Timer → `packages/core/src/machines/idle-timer.ts`

- **Contract**:
  - Canonical `createStoreMachine` with injectable `now` clock, `timeoutMs`, and `warningBeforeMs`.
  - Transitions: `active` → `warning` → `idle`, plus `ACTIVITY` reset and `PAUSE`/`RESUME`.

## 3. WAI-ARIA SplitButton → `packages/core/src/machines/split-button.ts`

- **Contract**:
  - Pairs a primary action button (`PRIMARY_PRESS`) with a secondary menu trigger (`TOGGLE_MENU`, `OPEN_MENU`, `CLOSE_MENU`, `ArrowDown` open, `Escape` close), exposing ARIA `aria-haspopup="menu"` and `aria-expanded`.
