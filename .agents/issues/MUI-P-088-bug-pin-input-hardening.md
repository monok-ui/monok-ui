# MUI-P-088: Harden `@monok-ui/core/pin-input` (Memoization, OTP Sanitization, Mid-Code Paste & Duplicate `onComplete`)

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Issues Found in Audit
1. `project()` in `packages/core/src/machines/pin-input.ts` allocated a fresh `cells` array on every `getSnapshot()` call instead of memoizing by `(length, value)`.
2. `PASTE` only stripped whitespace, not hyphens (`123-456`) or non-digits when `numericOnly` is set.
3. `PASTE` ignored active/target slot index, overwriting earlier slots.
4. `PASTE` fired `onComplete` even when pasting the exact same complete code already in `value`.
5. `SET_CHAR` allowed non-digit characters when `numericOnly` is true.
