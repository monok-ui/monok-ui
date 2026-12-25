# MUI-H-028: WC Wave 15 Elements (`editable`, `empty-state`, `live-region`, `scroll-area`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 4 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**26 total WC elements**):
  - `editable.ts` / `editable-register.ts` (`<mk-wc-editable>`): `[data-part="preview"]` -> `[data-part="input"]`, IME-safe Enter commit, Escape revert, focus restore, `commit`/`cancel` CustomEvents, controlled & uncontrolled support.
  - `empty-state.ts` / `empty-state-register.ts` (`<mk-wc-empty-state>`): non-destructive `role="status"`, `aria-live="polite"`, syncs `data-layout`.
  - `live-region.ts` / `live-region-register.ts` (`<mk-wc-live-region>`): `politeness` attr, `announce(msg)` toggling trailing `\u200B` on repeated identical messages so screen readers re-announce.
  - `scroll-area.ts` / `scroll-area-register.ts` (`<mk-wc-scroll-area>`): ensures `[data-part="viewport"]` has keyboard focusability (`tabindex="0"`) and updates `--mk-scroll-progress` on passive scroll without mutating children.
- Guarded `attributeChangedCallback` with `if (!this.isConnected) return;` across all 4 elements.
- Exported all 4 modules, types, and `/register` entrypoints in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 5 tests in `packages/wc/src/wc.test.ts` (**31 total tests**).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**31/31 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**128 boundary targets**).
