# MUI-P-099: React `PinInput` Safari SMS Autofill, `Slider` RTL & `ToastViewport` IME Polish

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- `PinInput` (`packages/react/src/controls.tsx`): routed multi-character `onChange` values (iOS Safari `autocomplete="one-time-code"` autofill) through `PASTE` with `index`, wired `onPaste` with slot `index`, and set `inputMode="numeric"` when `numericOnly` is true.
- `Slider`: switched thumb positioning from `left: pct` to `insetInlineStart: pct` for RTL support.
- `ToastViewport`: guarded `Alt+T` shortcut with `isImeComposing(e)`.
