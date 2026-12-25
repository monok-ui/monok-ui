# MUI-H-019: Add website maturity filter pills and Live Galleries link bar

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Marketplace visitors could not filter `registry/index.json` implementations by maturity (`preview` / `experimental`) or jump directly from the homepage to the live HTML galleries.

## Plan / Scope

- Add **Maturity** filter pills (`All`, `Preview`, `Experimental`) to `website/index.html` and wire `state.maturity` filtering and reset in `website/app.js`.
- Add a compact **Live Galleries** link bar (`#live-galleries`) pointing to `../examples/marketplace-catalog.html`, `../examples/editorial-and-glass-gallery.html`, and `../examples/interop/vanilla-html-example.html`, styled strictly with `--mk-solid-*` tokens in `website/styles.css`.
- Preserve zero `backdrop-filter` in `website/styles.css` and zero `innerHTML`/`outerHTML` in `website/app.js`.
- Extend `website/smoke-check.mjs` to assert the maturity filter pills and Live Galleries bar links.

## Verification

- `node --check website/app.js` — passed (exit 0).
- `node website/smoke-check.mjs` — `Smoke check passed (139 checks).`
