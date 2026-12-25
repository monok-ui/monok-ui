# MUI-P-069: SSR-Safe DOM Hotkey Binder (`@monok-ui/dom`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add `packages/dom/src/hotkeys.ts` providing `detectHotkeyPlatform()`, `isEditableTarget()`, and `bindHotkeys(target, bindings, options)` wrapping `@monok-ui/core/hotkeys` with IME composition guards, editable-field protection, and `blur` / `visibilitychange` stuck-key cleanup.
