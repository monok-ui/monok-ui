# Wave 17 OSS Benchmark: Hotkey Chord Normalization, Stuck-Key Guards & Native Bridge Parity

- **Date**: 2026-12-26
- **Issue**: `MUI-P-067`
- **Referenced Projects**: TanStack Hotkeys, `react-hotkeys-hook`, `tinykeys`, Vant 4, NutUI, TDesign Mobile, React Spectrum S2

## Key Findings

1. **Cross-Platform Shortcut Normalization (`TanStack Hotkeys`)**
   - Hardcoding `ctrl+s` / `meta+s` duplicates logic and breaks display badges.
   - Canonical **`Mod+...`** token resolves to `Meta` (`⌘`) on macOS/iOS and `Control` (`Ctrl`) on Windows/Linux.
   - Consistent ordering (`Mod` → `Alt` → `Shift` → key) prevents `Mod+Z` vs `Mod+Shift+Z` collisions.

2. **CJK IME & Editable-Target Protection**
   - Standard typing keys must be ignored inside `<input>`, `<textarea>`, `<select>`, and `contenteditable` unless the chord uses `Mod`/`Alt` or is `Escape`.
   - Active IME composition (`isComposing` / `keyCode === 229`) must always suppress shortcut firing.

3. **macOS `Command` Stuck-Key Mitigation**
   - macOS browsers drop `keyup` events for keys released while `Meta` is held; tracking active keys requires resetting held state on `blur`, `visibilitychange`, or `Meta` release (`KeyStateTracker`).

4. **RN Native Bridge Parity Gap Identified**
   - Both `MonokRnNativeModule.swift` and `MonokRnNativeModule.kt` already implement `presentAlert`, `clampDateIso`, and `isAllowedMediaUrl`, but neither exposes `presentDatePicker` (with `.date`/`.time`/`.datetime` parity), and `native/bridges/rn-native/src/index.ts` lacks typed JS helpers `presentNativeAlert` and `presentNativeDatePicker`.

## Wave 17 Plan

- **Parent (`MUI-P-067..071`)**:
  - `MUI-P-067`: This benchmark record
  - `MUI-P-068`: Pure zero-DOM `@monok-ui/core/hotkeys` (`parseHotkey`, `matchesHotkey`, `formatHotkeyDisplay`, `createKeyStateTracker`)
  - `MUI-P-069`: DOM `bindHotkeys` helper in `packages/dom/src/hotkeys.ts` (IME guard, editable-target protection, `blur`/`Meta` stuck-key reset)
  - `MUI-P-070`: Expose `presentDatePicker` on Swift + Kotlin `MonokRnNativeModule` bridges and add typed `presentNativeAlert` + `presentNativeDatePicker` JS adapters with non-throwing fallback in `@monok-ui/rn-native`
  - `MUI-P-071`: React `useHotkeys` + `<KbdShortcut>` + conformance tests
- **Helium (`MUI-H-026..030`)**:
  - Expand `examples/marketplace-catalog.html` with Wave 14–16 demos (`Editable`, `EmptyState`, `LiveRegion`, `ScrollArea`, RTL toggle)
  - Upgrade `website/` with live `LTR / RTL` switch + `flagship-app.html` gallery link + expanded `smoke-check.mjs`
  - Add `@monok-ui/wc` +4 Light DOM elements (`editable`, `empty-state`, `live-region`, `scroll-area` → **26 WC elements**)
  - Add `@monok-ui/mp` pure `hotkeys`/gesture helper + 5 more easycom SFCs (→ **30 SFCs**)
  - Add `docs/TESTING_AND_QUALITY_GATES.md` & sync `packages/{wc,mp}/README.md`
