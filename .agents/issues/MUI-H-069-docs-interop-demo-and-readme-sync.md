# MUI-H-069: Interop Demo & README Sync (`search-swatch-demo.html`)

- Status: closed
- Type: docs
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `examples/interop/search-swatch-demo.html` showcasing `<mk-wc-search-field>` and `<mk-wc-color-swatch-picker>` styled with `design-packs/sculpted-solid/dist/index.css` (strictly verified `--mk-solid-*` tokens, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, `forced-colors`, preset/mode/RTL toggles, safe `textContent` APIs). Synced `examples/interop/README.md` (44 WC elements), `packages/wc/README.md` (44 elements + subpath exports + demo link), and `packages/mp/README.md` (62 SFCs + `./search-field` + `./color-swatch`).
