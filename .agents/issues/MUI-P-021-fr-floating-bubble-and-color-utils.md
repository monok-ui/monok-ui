# MUI-P-021: Add Vant FloatingBubble edge-snap & React Aria Color parsing/WCAG core utilities

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Continuing the Wave 4 OSS benchmark (`Vant 4 FloatingBubble`, `React Aria ColorField/ColorSwatch`):
1. `floating-bubble.ts`: Pure zero-DOM drag clamp & magnetic left/right edge-snap coordinate solver (keeps continuous drag on UI thread / CSS transform).
2. `color.ts`: Pure zero-DOM hex/RGB/HSL parser, formatter, and WCAG 2.1 contrast helper powering accessible `ColorSwatch` / `ColorField` across Web, RN, and mini-programs.

## Plan / Scope

- Add `packages/core/src/machines/floating-bubble.ts` and `packages/core/src/machines/color.ts` + export in `core/src/index.ts` & `core/package.json`.
- Add `ColorSwatch` and `FloatingBubble` React components in `packages/react/src/wave5.tsx` (plus `ScrollArea` and `NoticeCard` / `Statistic` animated-ready tabular card!).
- Add `packages/vue/src/wave5.ts` parity (`MkColorSwatch`, `MkStatistic`).
- Add tests and manifests after Wave 4 build passes.
