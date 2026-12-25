# MUI-P-039: Add conformance tests for TreeView roving DOM focus & Fab Escape close

- **Type**: chore
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification

- `packages/conformance/src/goal-w10-conformance.test.ts` asserts real `document.activeElement` movement across `TreeView` on ArrowDown/ArrowRight/ArrowLeft/Home/End and confirms `Fab` menu closes on `Escape`.
