# MUI-H-066: `@monok-ui/wc` 42 -> 44 Light DOM Elements (`search-field` & `color-swatch-picker`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-search-field>` (`packages/wc/src/search-field.ts`, `search-field-register.ts`) and `<mk-wc-color-swatch-picker>` (`packages/wc/src/color-swatch-picker.ts`, `color-swatch-picker-register.ts`), exported both in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts` (62 -> 68 tests).

## Key Behaviors
- `<mk-wc-search-field>`: non-destructive enhancer for host `<input type="search">` + optional `[data-part="clear"]` supporting IME-safe `Enter` submit (`mk-submit`), `Escape` clear (`mk-clear` + focus return), `data-has-value` sync, disabled/readonly guards, and disconnected `attributeChangedCallback` guard.
- `<mk-wc-color-swatch-picker>`: non-destructive enhancer for `[role="radiogroup"]` / `[data-part="swatch"]` supporting RTL-mirrored `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown` (using `columns` attr), `Home`/`End`, `Enter`/`Space`, 3-to-6-digit hex normalization, `aria-checked`, `data-selected`, disabled skipping, `mk-change` CustomEvent, and disconnected `attributeChangedCallback` guard.
