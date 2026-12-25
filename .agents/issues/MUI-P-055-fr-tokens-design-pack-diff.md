# MUI-P-055: Design Pack Token Parity & Diff Helper (`@monok-ui/tokens`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Added `packages/tokens/src/diff.ts` (`diffDesignPackTokens`, `formatTokenDiffReport`) and exported via `packages/tokens/src/index.ts`.
- `pnpm --filter @monok-ui/tokens run build` passed.
- `packages/conformance/src/goal-w14-tokens-diff.test.ts` (**3/3 PASS**).
