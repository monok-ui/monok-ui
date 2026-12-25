# MUI-H-033: WC Wave 20 Elements (`error-summary`, `kbd-shortcut`, `wizard`, `metric-tile`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 4 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**30 total WC elements**):
  - `error-summary.ts` / `error-summary-register.ts` (`<mk-wc-error-summary>`): ensures `role="alert"` and `tabindex="-1"`, exposes `focusSummary()`, and intercepts `href="#id"` clicks to smoothly scroll to and focus the target field.
  - `kbd-shortcut.ts` / `kbd-shortcut-register.ts` (`<mk-wc-kbd-shortcut>`): parses `hotkey` (e.g. `Mod+Shift+K`) and formats platform-specific output (`⇧⌘K` for `platform="mac"`, `Ctrl+Shift+K` for `platform="other"`) non-destructively inside `[data-part="label"]` or an empty host.
  - `wizard.ts` / `wizard-register.ts` (`<mk-wc-wizard>`): syncs `[data-part="step"]` `data-status` (`completed`/`active`/`pending`/`disabled`) and `aria-current="step"`, toggles `[data-part="panel"]` visibility, handles `[data-part="next"]` / `[data-part="prev"]` and `linear` step clicks, reflects `step`, and emits `stepchange` CustomEvent.
  - `metric-tile.ts` / `metric-tile-register.ts` (`<mk-wc-metric-tile>`): syncs `data-trend` (`up`/`down`/`flat`) and dynamic `aria-label` on `[data-part="delta"]` while preserving hand-authored labels, with zero chart engine.
- Guarded `attributeChangedCallback` with `if (!this.isConnected) return;` across all 4 elements.
- Exported all 4 modules, types, and `/register` entrypoints in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 5 unit tests in `packages/wc/src/wc.test.ts` (**36 total tests**, exceeding the `>= 35` target).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**36/36 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**130 boundary targets**).
