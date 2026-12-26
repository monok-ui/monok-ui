# MUI-H-076: `@monok-ui/wc` 46 -> 48 Light DOM Elements (`angle-slider` & `grid-list`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-angle-slider>` (`packages/wc/src/angle-slider.ts`, `angle-slider-register.ts`) and `<mk-wc-grid-list>` (`packages/wc/src/grid-list.ts`, `grid-list-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts` (76 -> 83 tests).

## Key Behaviors
- `<mk-wc-angle-slider>`: non-destructive enhancer for `[data-part="thumb"]` and `[data-part="value"]`, attributes `value`, `min` (`0`), `max` (`360`), `step` (`1`), `large-step` (`45`), `wrap` (default `true`), `disabled`, `readonly`, clockwise 12-o'clock pointer math (`atan2(dx, -dy)`), `Arrow`/`Shift+Arrow` (10×step)/`PageUp`/`PageDown`/`Home`/`End`, finite guards, `role="slider"`, `aria-valuemin/max/now/valuetext`, `--mk-angle: <val>deg`, `mk-change` `{ value }`, and disconnected `attributeChangedCallback` guard.
- `<mk-wc-grid-list>`: non-destructive enhancer for `[data-part="item"]` (`data-id`, optional `data-text`, optional `disabled`/`aria-disabled`), `selection-mode="none|single|multiple"`, `ArrowDown`/`ArrowUp`/`Home`/`End` skipping disabled, `Shift+Arrow` range selection, `Ctrl/Cmd+A` select-all (skipping disabled), `Space`/`Enter` toggle/activate, wrap-around typeahead prefix jump, `ArrowRight`/`ArrowLeft`/`Escape` inner-focus tracking (`data-inner-focus`), `mk-selection-change` `{ selectedIds }`, and disconnected `attributeChangedCallback` guard.
