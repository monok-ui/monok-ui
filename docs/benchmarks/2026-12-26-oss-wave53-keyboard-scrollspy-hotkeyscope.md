# Wave 53 OSS Benchmark — Keyboard Insets, ScrollSpy & HotkeyScope

- **Date**: 2026-12-26
- **Issue**: `MUI-P-267`
- **Scope**: Native keyboard geometry (`MonokKeyboardService`), docs TOC scroll tracking (`scroll-spy`), nested shortcut isolation (`hotkey-scope`), and changelog/release-note community templates.

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Soft-keyboard insets** | Apple `UIResponder.keyboardFrameEndUserInfoKey` / `keyboardAnimationDurationUserInfoKey`; Android `WindowInsets.Type.ime()` (API 30+); uni-app `uni.onKeyboardHeightChange`; `react-native-keyboard-controller` | Subtract `WindowInsets.Type.navigationBars()` bottom inset from `ime()` so gesture bars are never double-counted. Normalize `heightPx` (finite, `>= 0`) and `animationDurationMs` (`0..1000`) into a single `KeyboardInsetSnapshot` inside pure `MonokNativeCore` — zero external SDKs. |
| **ScrollSpy TOC tracking** | Bootstrap ScrollSpy, Radix/Fumadocs TOC hooks, VitePress outline tracker | Pure offset-threshold solver (`computeScrollSpyActive`): walk sorted section offsets, select the last section whose `top <= scrollTop + offsetPx`, and snap to the final item when at scroll bottom so short trailing sections remain reachable. |
| **HotkeyScope isolation** | `react-hotkeys-hook` scopes, Mousetrap/Tinykeys modal pause patterns, Ark/Zag focus scope interplay | Separate keyboard shortcut isolation (`createHotkeyScopeStack`) from DOM focus trapping (`focus-scope`): push/pop named scopes so modals, command palettes, and drawers only dispatch bindings active on the topmost scope. Supports `isActive(scope)` and safe duplicate-push/pop guards. |
| **Release Note Card** | GitHub Releases cards, Linear Changelog entries, Mintlify `<Update>` blocks | Structured MIT template with version tag, semantic date, `Added` / `Fixed` / `Security` badge summaries, zero `backdrop-filter`, logical CSS, and `@media (forced-colors: active)` system-color borders. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
- External keyboard-tracking SDKs (`react-native-keyboard-controller`) are **not** vendored into `MonokNativeCore`; `MonokKeyboardService` stays pure stdlib (`Foundation` / Android `WindowInsets` API 30+).
