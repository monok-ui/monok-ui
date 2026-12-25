# MUI-P-050: Sculpted Solid RTL Logical CSS, Forced-Colors & Mobile WebView Polish

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Replaced physical `margin-left/right`, `padding-left/right`, `border-left/right`, `left`/`right`, and `text-align: left` across 11 `design-packs/sculpted-solid/src/styles/*.css` files with logical properties (`inset-inline-*`, `padding-inline`, `margin-inline-start`, `border-inline-*`, `text-align: start`) plus `[dir="rtl"]` flip on `notice-bar` warning bar.
- Added `a11y-webview.css` (22nd module) with `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `env(safe-area-inset-bottom)`, `100dvh`, and `@media (forced-colors: active)` system colors (omitted from MP WXSS).
- `pnpm --filter @monok-ui/design-sculpted-solid run build` + `goal-w14-css-a11y.test.ts` (**3/3 PASS**).
