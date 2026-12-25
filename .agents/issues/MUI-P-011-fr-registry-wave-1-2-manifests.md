# MUI-P-011: Register Wave 1/2 components, sheet-snap, uni-app SFC, and expanded WC primitives

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

After `/goal` Waves 1 & 2 and Helium's `MUI-H-001`/`MUI-H-002`, 16 new artifacts exist across `@monok-ui/core`, `@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/wc`, and `@monok-ui/mp`, but are not yet registered in `registry/manifests/` or indexed in `registry/index.json` / `registry/llms.txt`.

## Plan / Scope

- Add 16 MIT schema-v1 manifests under `registry/manifests/`:
  - `solid-alert-dialog`, `solid-dropdown-menu`, `solid-combobox`, `solid-calendar`
  - `solid-textarea`, `solid-tag`, `solid-search-bar`, `solid-toggle-group`, `solid-radio-card`, `solid-data-table`
  - `solid-ai-v2`, `solid-floating-dock`, `solid-ticket-card`, `solid-action-sheet`
  - `sheet-snap`, `uni-app-sfc`
- Update `wc-primitives.manifest.json` to include `mk-wc-checkbox`, `mk-wc-tabs`, and `mk-wc-accordion`.
- Rebuild clean UTF-8 `registry/index.json` and `registry/llms.txt` via `pnpm run build:registry`.

## Verification

- `monok validate` passes on all 47 manifests.
- `website/smoke-check.mjs` passes across all 47 items.
