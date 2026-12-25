# MUI-H-070: `website/` Sort Selector & `>= 290` Smoke Checks

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added an accessible `<select id="sort-select">` (`Relevance`, `Name A–Z`, `Most Targets`, `Maturity`) next to the search bar with `<label id="sort-label" for="sort-select">`, wired `state.sort` into `renderCatalog()` and `resetAllFilters()`, and localized across `EN / 中文 / العربية` strictly via `textContent` (zero `innerHTML`/`outerHTML`). Linked `../examples/interop/search-swatch-demo.html` in `#live-galleries`, synced `#pack-compare-strip` live counts (`Sculpted Solid`: 29 after concurrent `wave35.css` build, `Editorial`: 26, `Liquid Glass`: 25) across HTML and all 3 locales, preserved zero `backdrop-filter` and logical CSS properties in `website/styles.css`, and extended `website/smoke-check.mjs` past 290 checks.
