# MUI-P-085: Core `viewport` Contract & SSR-Safe DOM `media` / `clipboard` Helpers

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: 4cf6538

## Goal
Add zero-DOM `packages/core/src/machines/viewport.ts` (`classifyBreakpoint`, `shouldTriggerInfiniteLoad`) and SSR-safe `packages/dom/src/media.ts` (`watchMediaQuery`, `watchReducedMotion`, `watchColorScheme`, `watchForcedColors`, `copyTextToClipboard`).
