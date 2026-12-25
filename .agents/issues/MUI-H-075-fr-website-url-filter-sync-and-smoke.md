# MUI-H-075: `website/` Shareable URL Filter Sync & `>= 340` Smoke Checks

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Hydrated and synchronized active marketplace filters (`q`, `fw`, `pack`, `tier`, `sort`, `community`, `native`) with `window.location.search` via `URLSearchParams` + `history.replaceState` wrapped in `try/catch` for `file://` and sandboxed frames. Added compact `#copy-filter-link-btn` (`Copy link`) localized across `EN / 中文 / العربية` strictly via `textContent` (zero `innerHTML`/`outerHTML`). Linked `../examples/interop/rail-rangeslider-demo.html` in `#live-galleries`, synced `#pack-compare-strip` live counts to on-disk `dist/` counts (`Sculpted Solid`: 30, `Editorial`: 28, `Liquid Glass`: 27), preserved zero `backdrop-filter` and logical CSS properties in `website/styles.css`, and extended `website/smoke-check.mjs` past 340 checks.
