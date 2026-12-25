# MUI-P-019: Register Wave 4 components & core contracts in marketplace registry

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Make all Wave 4 components and core contracts discoverable via `@monok-ui/mcp`, `monok CLI`, `registry/llms.txt`, and `website/`.

## Plan / Scope

- Add MIT schema-v1 manifests under `registry/manifests/` for:
  - `solid-countdown`, `solid-notice-bar`, `solid-result`, `solid-price`, `solid-avatar-group`, `solid-hover-card`, `solid-context-menu`, `solid-file-upload`, `solid-copy-button`, `solid-watermark`, `solid-fab`, `solid-timeline`, `solid-form-field` (total **60** manifests in registry!).
- Rebuild clean UTF-8 `registry/index.json` and `registry/llms.txt` once Helium finishes.
