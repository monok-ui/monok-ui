# MUI-H-132: `@monok-ui/mp` 45 -> 47 zero-DOM modules & 110 -> 114 easycom SFCs (`slug-utils`, `chunk-pager`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added 2 pure zero-DOM ES2022 runtime modules (`packages/mp/src/slug-utils.ts` and `packages/mp/src/chunk-pager.ts`) and 4 Vue 3 `easycom` SFC templates under `packages/mp/sfc/` (`mk-slug-preview.vue`, `mk-page-slice.vue`, `mk-api-rate-limit-card.vue`, `mk-team-seat-meter.vue`), bringing totals to **47 zero-DOM modules** and **114 easycom SFCs**. Exported both modules in `packages/mp/src/index.ts` and `packages/mp/package.json`, and added 8 unit tests in `packages/mp/src/mp.test.ts` (127 -> **135** total).

## Key Behaviors
- `slug-utils.ts`: `slugifyMp` and `sanitizeMpFilename` with zero-DOM parity against `MonokSlugService` and `@monok-ui/core` (including Windows reserved names, control/illegal char stripping, trailing dot/space trimming, and 120-char cap).
- `chunk-pager.ts`: `computeMpPageSlice` with zero-DOM parity against `packages/core/src/machines/chunk-pager.ts` (finite/non-negative clamping, partial last page, and `pageSize` fallback to `10`).
- Zero `window`, `document`, or `HTMLElement` globals across all 47 modules in `packages/mp/src/`.
