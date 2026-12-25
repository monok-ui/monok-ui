# MUI-H-035: Community Submission & Design Pack Authoring Guides

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Created `docs/COMMUNITY_SUBMISSION_GUIDE.md` covering end-to-end MIT community contribution: `schemaVersion: "1"` manifest fields, `isSafeRelativePath` rules, zero `installScript` and forbidden supply-chain keys, SHA-256 digest generation and Gate 6 `scripts/verify-manifest-hashes.ts`, `monok validate`, `monok stats`, the three reference templates (`@community/flight-card`, `@community/ai-status-card`, `@community/metric-tile`), and a PR checklist.
- Created `docs/DESIGN_PACK_AUTHORING.md` covering open `--mk-<design>-*` token scoping, zero closed design-language/preset unions enforced by `scripts/verify-package-boundaries.ts`, `tokens.json` schema & `compileDesignPackTokens`, `diffDesignPackTokens` / `formatTokenDiffReport`, WCAG 2.1 AA contrast gate (`scripts/verify-token-contrast.ts`), RTL logical CSS, `@media (forced-colors: active)`, and optical vs zero-blur fallback policies.

## Verification
- `pnpm exec tsx scripts/verify-md-links.ts` passed (**99 relative markdown links**).
- `pnpm exec tsx scripts/verify-token-contrast.ts` passed (**72/72 color pairs**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**130 boundary targets**).
