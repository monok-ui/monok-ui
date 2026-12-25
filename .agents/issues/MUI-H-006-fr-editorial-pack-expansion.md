# MUI-H-006: Expand Editorial design pack with card, tabs, accordion, input, badge, dialog, and toast

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`design-packs/editorial/` previously styled only `button` under `[data-mk-design="editorial"]`. Expanding it to cover core editorial UI primitives lets apps and galleries adopt the high-craft zero-blur ink/serif design language end-to-end without CSS bleed or `backdrop-filter`.

## Changes Shipped

- Expanded `design-packs/editorial/tokens.json` (`ink` light/dark) with semantic WCAG 2.1 AA (>= 4.5:1) color, radius (`0px`), spacing, typography, and elevation tokens (`--mk-editorial-*`).
- Expanded `design-packs/editorial/scripts/build.ts` to emit scoped `[data-mk-design="editorial"]` stylesheets for `button`, `card`, `tabs`, `accordion`, `input`, `badge`, `dialog`, and `toast` into `dist/*.css` and combined `dist/index.css` with zero `backdrop-filter`.
- Updated `design-packs/editorial/package.json` (`0.3.0`) with individual CSS subpath exports while retaining `"sideEffects": ["**/*.css"]`.

## Verification

- `pnpm --filter @monok-ui/design-editorial run build` — exit 0 (`Built scoped editorial tokens & 8 component stylesheets (zero backdrop-filter).`)
- Verified `design-packs/editorial/dist/*.css` contains zero `backdrop-filter` declarations.
- `pnpm exec tsx scripts/verify-token-contrast.ts` — `[PASS] verify-token-contrast: all 72 color pair(s) meet >= 4.5:1 WCAG AA.` (plus all 18 additional editorial semantic pairs verified >= 5.02:1).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 91 boundary target(s).`
