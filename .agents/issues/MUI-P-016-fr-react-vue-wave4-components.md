# MUI-P-016: Add React & Vue Wave 4 components (CountDown, NoticeBar, Result, Price, AvatarGroup, HoverCard, ContextMenu, FileUpload, CopyButton, Watermark, Fab, Timeline, FormField)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Deliver the Wave 4 components benchmarked from Vant 4, TDesign Mobile, NutUI 4, HeroUI, Base UI 1.0, and React Aria with Sculpted Solid zero-blur CSS tokens and full keyboard/ARIA accessibility.

## Plan / Scope

- Add `design-packs/sculpted-solid/src/styles/wave4.css` (registered in `scripts/build.ts` and `package.json`).
- Add `packages/react/src/wave4.tsx` (13 components) and `packages/vue/src/wave4.ts` (parity subset: `MkCountDown`, `MkNoticeBar`, `MkResult`, `MkPrice`, `MkAvatarGroup`, `MkCopyButton`, `MkFormField`, `MkTimeline`, `MkWatermark`).
- Export from subpaths + root barrels in `react` and `vue`.
- Add Vitest conformance tests in `packages/conformance/src/goal-w4-wave4-components.test.ts`.
