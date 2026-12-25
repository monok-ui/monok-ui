# MUI-H-071: `@monok-ui/wc` 44 -> 46 Light DOM Elements (`navigation-rail` & `range-slider`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-navigation-rail>` (`packages/wc/src/navigation-rail.ts`, `navigation-rail-register.ts`) and `<mk-wc-range-slider>` (`packages/wc/src/range-slider.ts`, `range-slider-register.ts`), exported both in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts` (68 -> 76 tests).

## Key Behaviors
- `<mk-wc-navigation-rail>`: non-destructive enhancer syncing `mode` (`compact | medium | expanded`), `[data-part="toggle"]` expand/collapse (`aria-expanded`, hidden/disabled in `compact`), `[data-part="item"]` `aria-current="page"`, single-tab-stop roving Arrow/Home/End focus (RTL-aware in compact mode), disabled skipping, `mk-change` CustomEvent, and disconnected `attributeChangedCallback` guard.
- `<mk-wc-range-slider>`: non-destructive enhancer for two independent `role="slider"` thumbs (`[data-thumb="start|end"]`), `min`/`max`/`step`/`min-distance`, non-crossing clamp, finite guards, RTL-mirrored `ArrowLeft`/`ArrowRight`, `PageUp`/`PageDown`, `Home`/`End`, logical `insetInlineStart` and `inlineSize` sync, `mk-change` CustomEvent, and disconnected `attributeChangedCallback` guard.
