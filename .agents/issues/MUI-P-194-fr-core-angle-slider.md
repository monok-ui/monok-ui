# MUI-P-194: Core Machine — AngleSlider (Ark UI Benchmark)

- **ID**: `MUI-P-194`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `packages/core/src/machines/angle-slider.ts` (`createAngleSliderMachine`, `pointerAngleFromCenter`, `normalizeAngle`) with circular wrap/clamp modes, `Shift` 10x step, `PageUp`/`PageDown` large step, `Home`/`End`, `NaN`/`Infinity` defensive guards, disabled/readOnly guards, and ARIA slider + `--mk-angle` CSS variable contract.

## Artifacts

- [angle-slider.ts](file:///D:/Creative/monok-ui/packages/core/src/machines/angle-slider.ts)
- [goal-w38-angle-slider-grid-list.test.ts](file:///D:/Creative/monok-ui/packages/conformance/src/goal-w38-angle-slider-grid-list.test.ts)
