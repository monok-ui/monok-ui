# MUI-P-036: Fix TreeView real DOM roving focus, Fab Escape close & RN test mock prop stripping

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

1. `packages/react/src/wave7.tsx` `TreeView` updates `snapshot.focusedId` on ArrowUp/Down/Left/Right/Home/End without moving real DOM `.focus()` to the target treeitem button.
2. `packages/react/src/wave4.tsx` `Fab` menu should close cleanly on `Escape`.
3. `packages/conformance/src/goal-w4b-runtime.test.ts` mock RN primitives leak `accessibilityRole`/`accessibilityState`/`accessibilityValue` onto DOM nodes, causing noisy React 19 stderr warnings.
