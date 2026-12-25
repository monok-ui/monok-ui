# MUI-H-010: Add website category filters, live summary counter, and multi-pack gallery

- **Type**: chore
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

As the static registry grows, the marketplace website needs deterministic category quick filter pills and a compact live summary counter (artifacts / frameworks / design packs). Developers also benefit from a single standalone gallery loading all three compiled Design Packs side by side.

## Changes Shipped

- Enhanced `website/index.html`, `website/app.js`, and `website/styles.css` with `Category` quick filter pills (`All`, `Forms`, `Overlays`, `AI / Agent`, `Mobile`, `Core Contracts`) inferred deterministically from manifest `id`/`kind`/`ai.summary`, plus a compact sculpted-solid live summary counter strip (`#stat-artifacts`, `#stat-frameworks`, `#stat-packs`). Maintained zero `backdrop-filter`, zero external DB, and safe DOM creation (`textContent`).
- Updated `website/smoke-check.mjs` to assert category pills, summary counters, zero `innerHTML`/`outerHTML`, and gallery stylesheet resolution.
- Created `examples/editorial-and-glass-gallery.html` loading all 3 compiled Design Pack stylesheets (`sculpted-solid`, `editorial`, `liquid-glass`) side by side with interactive mode/preset toggles and live demos for `card`, `tabs`, `accordion`, `input`, `badge`, `dialog`, `alert-dialog`, `toast`, `floating-dock`, and `live-pill`.

## Verification

- `node --check website/app.js` — exit 0
- `node website/smoke-check.mjs` — `Smoke check passed (74 checks).`
- Verified `inferCategories()` against all 47 manifests in `registry/index.json`: `forms: 21`, `overlays: 12`, `ai-agent: 3`, `mobile: 11`, `core-contracts: 7`.
