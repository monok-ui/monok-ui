# MUI-H-003: Deduplicate catalog CSS and add interactive component demos

- **Type**: chore
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`examples/marketplace-catalog.html` duplicated inline CSS for `live-pill`, `kbd`, `segmented`, and `command-palette` even though `saas.css`, `interactive.css`, `overlays.css`, and `batch6.css` are compiled into `design-packs/sculpted-solid/dist/index.css`. It also lacked interactive demos for the newer component scopes.

## Changes Shipped

- Removed duplicated inline CSS rules for `segmented`, `kbd`, `live-pill`, and `command-palette` (keeping only minimal interactive deltas such as `live-pill[data-active="false"]`, `::placeholder`, `:hover`, and `hold-confirm` progress fill).
- Added interactive demos wired to compiled `data-scope`/`data-part` contracts for `Select`, `NumberInput` (Stepper), `HoldToConfirm`, `Progress`, `Rating`, `Pagination`, `Drawer` (left/right + backdrop + Escape), `Tooltip`, `Popover`, and `Steps`.
- Added IME composition guard (`e.isComposing || e.keyCode === 229`) on the prompt composer `Enter` handler.

## Verification

- Verified selectors match `design-packs/sculpted-solid/dist/{saas,interactive,overlays,batch6}.css`.
- Static HTML/CSS/JS review completed cleanly; no changes outside `examples/marketplace-catalog.html`.
