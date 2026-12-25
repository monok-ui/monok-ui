# MUI-P-072: Vue 3 `useHotkeys` Composable & `MkKbdShortcut` Parity

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added `packages/vue/src/wave17-hotkeys.ts` (`useHotkeys`, `MkKbdShortcut`) using `@monok-ui/core/hotkeys` and `@monok-ui/dom/hotkeys`, exported from `packages/vue/src/index.ts` and `./wave17-hotkeys` in `packages/vue/package.json`, with SSR test coverage in `goal-w17-hotkeys.test.ts`.
