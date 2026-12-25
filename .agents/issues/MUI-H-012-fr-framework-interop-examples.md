# MUI-H-012: Add Tier-2 Light DOM framework interop examples

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Teams adopting Monok UI outside React/Vue/Angular need concise, realistic integration examples showing how `@monok-ui/wc` upgrades framework-owned Light DOM nodes without Shadow DOM or destructive DOM mutations.

## Changes Shipped

- Added `examples/interop/svelte5-example.svelte` (Svelte 5 Runes `$state`/`$derived` + `mk-wc-button`, `mk-wc-switch`, `mk-wc-dialog`).
- Added `examples/interop/solid-example.tsx` (SolidJS `createSignal` + `mk-wc-tabs`, `mk-wc-slider`, `mk-wc-rating` with JSX intrinsic element types).
- Added `examples/interop/astro-example.astro` (Astro static HTML + minimal module `<script>` hydrating `mk-wc-accordion` and `mk-wc-tooltip`).
- Added `examples/interop/vanilla-html-example.html` (standalone HTML importing `../../design-packs/sculpted-solid/dist/index.css` and compiled ES modules from `../../packages/wc/dist/*-register.js`, covering `button`, `switch`, `progress`, `number-input`, `countdown`, and `alert-dialog`).
- Added `examples/interop/README.md` explaining the Tier-2 zero-Shadow-DOM Light DOM integration strategy, SSR safety, bundler `sideEffects`, event contracts, and local preview instructions.

## Verification

- `node website/smoke-check.mjs` — `Smoke check passed (129 checks).` (includes asset/module resolution checks for `examples/interop/vanilla-html-example.html` stylesheet and all 6 ES module imports)
