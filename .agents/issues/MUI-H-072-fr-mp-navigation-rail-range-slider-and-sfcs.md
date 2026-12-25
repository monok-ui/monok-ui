# MUI-H-072: `@monok-ui/mp` Zero-DOM `navigation-rail` + `range-slider` & 62 -> 66 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added zero-DOM ES2022 headless models `packages/mp/src/navigation-rail.ts` (`createMpNavigationRailModel`, `resolveMpNavigationRailMode`) and `packages/mp/src/range-slider.ts` (`createMpRangeSliderModel`), exported both via `packages/mp/src/index.ts` and `packages/mp/package.json` (`./navigation-rail`, `./range-slider`), extended `packages/mp/src/mp.test.ts` with 6 new test suites, and added 4 Vue 3 easycom SFCs under `packages/mp/sfc/` (62 -> 66 total): `mk-release-banner.vue`, `mk-pricing-tier.vue`, `mk-range-slider.vue`, and `mk-progress-circle.vue` (zero Vue reserved prop collisions).

## Key Behaviors
- `navigation-rail.ts`: adaptive `compact` / `medium` / `expanded` breakpoints, persistent `userExpanded` override across resizes, roving keyboard navigation (RTL-aware in compact mode), disabled skipping, and finite guards — zero DOM globals.
- `range-slider.ts`: dual-thumb non-crossing clamp, `minDistance`, RTL-mirrored `ArrowLeft`/`ArrowRight`, `PageUp`/`PageDown`, `Home`/`End`, and finite guards — zero DOM globals.
