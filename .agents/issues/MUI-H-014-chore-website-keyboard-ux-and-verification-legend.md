# MUI-H-014: Add website `/` search shortcut, verification tier legend, and empty-state reset

- **Type**: chore
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

The static marketplace website benefits from keyboard-first search navigation (`/` and `Escape`), an explicit legend defining all four verification trust tiers (`Official`, `Curated`, `Verified`, `Community`), and clear `Reset filters` affordances when queries return zero items.

## Changes Shipped

- Updated `website/app.js` with a global `/` shortcut that focuses and selects `#search-input` (skipping inputs, textareas, selects, contentEditable elements, modifiers, IME composition, and open modals), `Escape` handling to clear and blur `#search-input` when focused (while preserving modal Escape dismissal), `curated` label mapping, and live visibility sync for `#search-kbd` and `#empty-reset-btn`.
- Updated `website/index.html` with `aria-keyshortcuts="/"`, `#search-kbd` hint chip, `Reset filters` label on `#reset-filters-btn`, and the inline `#tier-legend` strip documenting `Official`, `Curated`, `Verified`, and `Community`.
- Updated `website/styles.css` with `.mk-search-kbd`, `.mk-tier-legend`, and `.mk-badge-curated` using strictly `--mk-solid-*` tokens (zero `backdrop-filter`).
- Updated `website/smoke-check.mjs` to assert the keyboard shortcut handlers, verification tier legend entries, `#empty-reset-btn`, `#search-kbd`, and `examples/interop/vanilla-html-example.html` asset/module imports.

## Verification

- `node --check website/app.js` — exit 0
- `node website/smoke-check.mjs` — `Smoke check passed (129 checks).`
- Confirmed zero `backdrop-filter` declarations in `website/styles.css` and zero `innerHTML`/`outerHTML` assignments in `website/app.js`.
