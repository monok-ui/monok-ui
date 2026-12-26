# MUI-P-314: Core 122 → 124 — `csv-safe` & `ratio-clamp` Zero-DOM Subpaths

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add zero-DOM ES2022 `packages/core/src/machines/csv-safe.ts` (`escapeCsvCell`, `serializeCsvRow`, `serializeCsvTable`) matching `MonokCsvEscapeService` #33 and `packages/core/src/machines/ratio-clamp.ts` (`clampRatio`, `computeMeterStatus` matching WHATWG `<meter>` optimum/suboptimum/even-less-good rules).

## Outcome
Exported via `packages/core/src/index.ts` and `packages/core/package.json` (`124` named subpaths).
