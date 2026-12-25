# MUI-P-071: React `useHotkeys`, `<KbdShortcut>` & Wave 17 Conformance Suite

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add React `useHotkeys` hook and `<KbdShortcut>` component (`packages/react/src/wave17-hotkeys.tsx`) built on `@monok-ui/core/hotkeys` and `@monok-ui/dom/hotkeys`, plus conformance tests covering chord parsing, `Mod` resolution, IME guard, editable-target protection, macOS `Meta` keyup reset, and React hook firing.
