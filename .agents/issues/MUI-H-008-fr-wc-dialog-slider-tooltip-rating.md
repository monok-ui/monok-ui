# MUI-H-008: Add Light DOM Web Components for dialog, slider, tooltip, and rating

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/wc` covers `button`, `switch`, `badge`, `checkbox`, `tabs`, and `accordion`. Adding non-destructive Light DOM enhancers for `dialog`, `slider`, `tooltip`, and `rating` rounds out common interactive primitives for SSR, Angular Hydration, Svelte 5, SolidJS, Astro, and Vanilla HTML.

## Changes Shipped

- Added `packages/wc/src/dialog.ts` & `dialog-register.ts` (`mk-wc-dialog`: modal backdrop click, `close-on-backdrop` / `close-on-escape` guards, Escape close, `open` attr sync, focus entry & restoration, close-trigger support, SSR-safe).
- Added `packages/wc/src/slider.ts` & `slider-register.ts` (`mk-wc-slider`: ArrowLeft/Right/Up/Down, Home, End, PageUp, PageDown, `role="slider"` ARIA, decimal-safe step snapping, horizontal/vertical range/thumb sync, controlled/uncontrolled).
- Added `packages/wc/src/tooltip.ts` & `tooltip-register.ts` (`mk-wc-tooltip`: hover/focus show, leave/blur/Escape hide, non-destructive `aria-describedby` linking, disabled guard).
- Added `packages/wc/src/rating.ts` & `rating-register.ts` (`mk-wc-rating`: star radio group click + Arrow/Home/End/Enter/Space keys, roving tabindex, `max` / `readonly` / `disabled` support).
- Exported all 4 elements and register subpaths in `packages/wc/package.json` (`0.3.0`, preserving `"sideEffects": ["**/*register.js", "**/*.css"]`) and `packages/wc/src/index.ts`.
- Added 4 `happy-dom` tests in `packages/wc/src/wc.test.ts` (13 tests total).

## Verification

- `pnpm --filter @monok-ui/wc run build` — exit 0
- `pnpm --filter @monok-ui/wc run test` — `Test Files 1 passed (1)`, `Tests 13 passed (13)` (26ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 91 boundary target(s).`
