# MUI-H-080: `website/` Export Filtered JSON Button & `>= 365` Smoke Checks

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `#export-filtered-json-btn` inside `website/index.html` and safe `exportFilteredJson()` handler in `website/app.js` that downloads the currently filtered and sorted registry items as pretty JSON via `Blob` + `URL.createObjectURL` + anchor click + immediate `URL.revokeObjectURL`, localized across `EN / 中文 / العربية` strictly via `textContent` (zero `innerHTML`/`outerHTML`). Linked `../examples/interop/angleslider-gridlist-demo.html` inside `#live-galleries`, updated `#pack-compare-strip` to actual on-disk `dist/` counts (`Sculpted Solid`: 31 including concurrent Parent `wave38.css`, `Editorial`: 30, `Liquid Glass`: 29), preserved zero `backdrop-filter` and logical CSS properties in `website/styles.css`, and extended `website/smoke-check.mjs` to 400 passing smoke checks including zero-DOM auditing across all 25 `packages/mp/src/*.ts` modules.
