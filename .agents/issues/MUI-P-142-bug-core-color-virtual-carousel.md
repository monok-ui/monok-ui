# MUI-P-142: Align `color.ts` WCAG 2.1 Threshold (`0.04045`) & Guard `virtual-list` / `carousel` Against `NaN`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
- Align `packages/core/src/machines/color.ts` sRGB linearization threshold from legacy `0.03928` to WCAG 2.1 **`0.04045`** (matching `@monok-ui/tokens/contrast.ts`) and guard `formatHexColor` against `NaN`.
- Add `Number.isFinite` guards to `virtual-list.ts` (`computeVirtualWindow`) and `carousel.ts` (`clampIndex`, `count`).
- Add regression suite `packages/conformance/src/goal-w31-color-virtual-carousel.test.ts`.
