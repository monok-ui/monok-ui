# MUI-H-037: Website Community Templates Filter & Keyboard Shortcuts Modal

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `#stat-community` readout inside the hero stats strip and an interactive **Community Templates (`@community/*`)** quick filter toggle (`#community-filter-btn`, synced with `resetAllFilters()` and `hasActiveFilter`) in `website/index.html`, `website/app.js`, and `website/styles.css`.
- Added the live gallery link to `../examples/interop/wizard-and-errors-demo.html` inside `#live-galleries`.
- Added a Sculpted Solid **Keyboard Shortcuts** modal (`#shortcuts-modal`, `role="dialog"`, `aria-modal="true"`, Escape & backdrop dismiss, focus restore) plus `#open-shortcuts-btn` header trigger and global `?` keyboard shortcut ignoring editable inputs, IME composition (`event.isComposing`), `ctrl`/`meta`/`alt` modifiers, and already-open modals.
- Preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and zero physical `margin/padding/border-left/right` box properties; added `#shortcuts-modal` and `.mk-shortcut-kbd` rules under `@media (forced-colors: active)`.
- Updated `website/smoke-check.mjs` to assert `#stat-community`, `#community-filter-btn`, `#shortcuts-modal`, `?` shortcut logic, `@community/*` filter logic, and `examples/interop/wizard-and-errors-demo.html` assets/imports and zero `backdrop-filter`.

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**176 checks**).
