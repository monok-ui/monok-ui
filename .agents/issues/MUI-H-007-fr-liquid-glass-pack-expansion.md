# MUI-H-007: Expand Liquid Glass design pack with dock, pill, card, tabs, alert-dialog, and toast

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`design-packs/liquid-glass/` previously shipped scoped optical lens styles only for `button`, `switch`, and `sheet`. Expanding it with `floating-dock`, `live-pill`, `card`, `tabs`, `alert-dialog`, and `toast` completes the optical showcase surface set while preserving solid fallbacks and WCAG 2.1 AA contrast.

## Changes Shipped

- Expanded `design-packs/liquid-glass/tokens.json` (`frost` and `obsidian`, `light` and `dark`) with `actionSoft`, `actionSoftText`, `successAccent`, `successSoft`, `successSoftText`, `dangerBackground`, `dangerForeground`, `dangerSoft`, and `dangerSoftText`.
- Expanded `design-packs/liquid-glass/scripts/build.ts` to emit scoped `[data-mk-design="glass"]` (`--mk-glass-*`) stylesheets for `dock` (`floating-dock`), `pill` (`live-pill`), `card`, `tabs`, `alert-dialog`, and `toast` alongside `button`, `switch`, and `sheet`. Every optical component includes both `@supports not (backdrop-filter: blur(1px))` and `@media (prefers-reduced-transparency: reduce)` solid fallbacks.
- Updated `design-packs/liquid-glass/package.json` (`0.3.0`) with individual CSS subpath exports while retaining `"sideEffects": ["**/*.css"]`.

## Verification

- `pnpm --filter @monok-ui/design-liquid-glass run build` — exit 0 (`Built scoped optical lens tokens, 9 component stylesheets, and graded fallbacks.`)
- Verified all 9 component CSS outputs include `backdrop-filter`, `@supports not (backdrop-filter: blur(1px))`, and `@media (prefers-reduced-transparency: reduce)`.
- `pnpm exec tsx scripts/verify-token-contrast.ts` — `[PASS] verify-token-contrast: all 72 color pair(s) meet >= 4.5:1 WCAG AA.` (plus all 23 additional liquid-glass semantic/fallback pairs verified >= 6.22:1).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 91 boundary target(s).`
