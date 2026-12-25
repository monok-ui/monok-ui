# MUI-P-068: Pure Zero-DOM Hotkeys Engine (`@monok-ui/core/hotkeys`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Implement zero-DOM cross-platform shortcut chord parsing, matching (`Mod` -> `Meta` on Apple, `Control` elsewhere), display formatting (`⌘K` vs `Ctrl+K`), editable-target policy, and `createKeyStateTracker()` mitigating macOS `Meta` keyup drops.
