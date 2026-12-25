# MUI-H-051: WC Wave 30 Elements (`fieldset`, `reorder-list`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 2 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**38 total WC elements**):
  - `fieldset.ts` / `fieldset-register.ts` (`<mk-wc-fieldset>`): non-destructive enhancer linking `[data-part="description"]` via `aria-describedby` onto `<fieldset>` (merging with hand-authored IDs), syncing `disabled` (`''`, `'false'`, removed) while preserving hand-authored `<fieldset disabled>`, and guarding `attributeChangedCallback` with `if (!this.isConnected) return;`.
  - `reorder-list.ts` / `reorder-list-register.ts` (`<mk-wc-reorder-list>`): WCAG 2.5.7 Light DOM enhancer wiring `[data-part="move-up"]` / `[data-part="move-down"]` buttons and IME-safe keyboard `Space`/`Enter` pick up -> `ArrowUp`/`ArrowDown` move -> `Space`/`Enter` drop -> `Escape` revert to origin, updating boundary button disabled states, emitting `mk-reorder` CustomEvent with `{ orderedIds }`, announcing in `[data-part="announcer"]`, and guarding `attributeChangedCallback` with `if (!this.isConnected) return;`.
- Exported both modules, types, and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 5 unit tests plus idempotent registration assertions in `packages/wc/src/wc.test.ts` (**52/52 passing tests**, exceeding `>= 51`).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**52/52 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**160 boundary target(s)**).
