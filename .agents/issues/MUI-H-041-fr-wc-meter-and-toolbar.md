# MUI-H-041: WC Wave 25 Elements (`meter`, `toolbar`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 2 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**34 total WC elements**):
  - `meter.ts` / `meter-register.ts` (`<mk-wc-meter>`): implements the WHATWG `<meter>` gauge algorithm (`optimum`, `suboptimum`, `even-less-good`), sets `role="meter"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` (preserving hand-authored values), `data-status`, and CSS var `--mk-meter-percent` (plus non-destructive `[data-part="track"]` / `[data-part="indicator"]` sync using logical `inlineSize`).
  - `toolbar.ts` / `toolbar-register.ts` (`<mk-wc-toolbar>`): implements WAI-ARIA APG single-tab-stop roving tabindex, `orientation="horizontal|vertical"`, RTL `dir="rtl"` arrow mirroring, `Home`/`End`, disabled skipping, `toggle-mode="none|single|multiple"`, `aria-pressed` / `data-state` sync, and `mk-change` CustomEvents.
- Guarded `attributeChangedCallback` with `if (!this.isConnected) return;` on both elements.
- Exported both modules, types, and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 4 unit tests plus idempotent registration assertions in `packages/wc/src/wc.test.ts` (**43 total tests**, meeting `>= 42`).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**43/43 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**150 boundary targets**).
