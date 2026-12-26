# MUI-H-096: `@monok-ui/wc` 54 -> 56 Light DOM Milestone (`marquee` & `color-area`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-marquee>` (`packages/wc/src/marquee.ts`, `marquee-register.ts`) and `<mk-wc-color-area>` (`packages/wc/src/color-area.ts`, `color-area-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (115 total).

## Key Behaviors
- `<mk-wc-marquee>`: non-destructive enhancer for `[data-part="track"]` and optional `[data-part="toggle"]`; attrs `paused`, `pause-on-hover`, `reverse`, `reduced-motion`; syncs `data-state="running|paused"`, `aria-pressed`, `pointerenter`/`pointerleave` hover pause; emits `mk-pause-change` `{ paused }`; guards disconnected `attributeChangedCallback`.
- `<mk-wc-color-area>`: non-destructive 2D surface enhancer for `[data-part="thumb"]`; attrs `x`/`y` (clamped `[0, 1]`, finite guards), `step` (`0.01`), `coarse-step` (`0.1`), `dir="ltr|rtl"`, `disabled`; RTL-mirrored `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown`, `Shift+Arrow` coarse stepping, `Home`/`End`; logical `insetInlineStart`/`insetBlockEnd`, `role="slider"`, `aria-valuemin/max/now/valuetext`; emits `mk-change` `{ x, y }`; guards disconnected `attributeChangedCallback`.
