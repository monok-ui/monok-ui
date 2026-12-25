# MUI-H-001: Expand Light DOM Web Components with Checkbox, Tabs, and Accordion

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/wc` previously shipped only `mk-wc-button`, `mk-wc-switch`, and `mk-wc-badge`. Adding strictly non-destructive Light DOM enhancers for `checkbox`, `tabs`, and `accordion` expands framework-agnostic hydration coverage (Angular Hydration, Svelte 5, SolidJS, Astro, Vanilla HTML) while preserving exact framework-owned child DOM nodes.

## Changes Shipped

- Added `packages/wc/src/checkbox.ts` and `packages/wc/src/checkbox-register.ts` (`mk-wc-checkbox`, tri-state `checked`/`unchecked`/`indeterminate`, controlled & uncontrolled, `data-part="indicator"` sync, `mk-change`).
- Added `packages/wc/src/tabs.ts` and `packages/wc/src/tabs-register.ts` (`mk-wc-tabs`, horizontal/vertical roving focus, automatic/manual activation, Home/End, nested-tab isolation, `hidden` panel sync, ID-only `aria-controls`/`aria-labelledby` wiring, `mk-change`).
- Added `packages/wc/src/accordion.ts` and `packages/wc/src/accordion-register.ts` (`mk-wc-accordion`, single/multiple, `collapsible` guard, ArrowUp/ArrowDown/Home/End navigation, `mk-change`).
- Exported subpaths (`./checkbox`, `./checkbox/register`, `./tabs`, `./tabs/register`, `./accordion`, `./accordion/register`) in `packages/wc/package.json` and `packages/wc/src/index.ts`, retaining `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Expanded `packages/wc/src/wc.test.ts` (9 tests total).

## Verification

- `pnpm --filter @monok-ui/wc run build` — exit 0
- `pnpm --filter @monok-ui/wc run test` — `Test Files 1 passed (1)`, `Tests 9 passed (9)` (15ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 79 boundary target(s).`
