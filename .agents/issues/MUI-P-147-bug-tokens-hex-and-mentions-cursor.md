# MUI-P-147: Strict Hex Parsing in `@monok-ui/tokens/contrast` & Finite Cursor Guard in `mentions.ts`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Reject malformed non-hex 3/6-char strings (e.g. `#zzzzzz`) loudly in `packages/tokens/src/contrast.ts` instead of silently producing `NaN`, and guard `detectActiveMention` against non-finite `cursorIndex`.
