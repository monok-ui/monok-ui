# MUI-H-038: WC Wave 22 Elements (`steps-bar`, `history-controls`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 2 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**32 total WC elements**):
  - `steps-bar.ts` / `steps-bar-register.ts` (`<mk-wc-steps-bar>`): observes `current`, clamps safely to step bounds, and non-destructively syncs `data-state="done|active|pending"`, `role="listitem"`, and `aria-current="step"` on owned `[data-part="step"]` elements.
  - `history-controls.ts` / `history-controls-register.ts` (`<mk-wc-history-controls>`): observes boolean `can-undo` / `can-redo` attributes, syncs `disabled` and `aria-disabled` on owned `[data-part="undo"]` / `[data-part="redo"]` controls, exposes `undo()` / `redo()`, and dispatches `undo` / `redo` CustomEvents only when enabled.
- Guarded `attributeChangedCallback` with `if (!this.isConnected) return;` across both elements.
- Exported both modules, types, and `/register` subpaths from `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 3 unit tests in `packages/wc/src/wc.test.ts` plus idempotent registration assertions (**39 total tests**, exceeding the `>= 38` target).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**39/39 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**136 boundary targets**).
