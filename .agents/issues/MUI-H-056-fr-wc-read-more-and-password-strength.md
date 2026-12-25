# MUI-H-056: WC 40 Elements Milestone (`read-more`, `password-strength`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 2 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**40 total WC elements**):
  - `read-more.ts` / `read-more-register.ts` (`<mk-wc-read-more>`): non-destructive enhancer toggling `expanded` attr, linking `[data-part="trigger"]` and `[data-part="content"]` with `aria-expanded` + `aria-controls` (auto-generating an ID only when absent), applying line-clamp styles only while collapsed and removing them on expand, supporting optional `expand-label`/`collapse-label` and `disabled`, emitting `mk-toggle` (`{ expanded }`), and guarding `attributeChangedCallback` with `if (!this.isConnected) return;`.
  - `password-strength.ts` / `password-strength-register.ts` (`<mk-wc-password-strength>`): non-destructive enhancer listening to child `<input>` events or `value` attr, scoring `0..4` with common-password cap at `1`, syncing `data-level`, `data-score`, `aria-valuenow`, `[data-part="indicator"]` `inlineSize`, `[data-part="level"]` text, and `--mk-password-strength-percent`, with disconnected guard.
- Exported both modules, types, and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 5 unit tests plus idempotent registration assertions in `packages/wc/src/wc.test.ts` (**57/57 passing tests**, exceeding `>= 56`).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**57/57 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**164 boundary target(s)**).
