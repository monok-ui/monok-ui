# MUI-H-054: Interop Demo & README Sync

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `examples/interop/reorder-and-fieldset-demo.html` demonstrating `<mk-wc-fieldset>` (`aria-describedby` linking + live `disabled` toggle) and `<mk-wc-reorder-list>` (Move Up / Move Down buttons, keyboard `Space`/`Enter` grab -> `ArrowUp`/`ArrowDown` move -> `Space`/`Enter` drop -> `Escape` revert, live `[data-part="announcer"]`, `mk-reorder` event log) styled with `design-packs/sculpted-solid/dist/index.css` (zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`, safe DOM APIs).
- Updated `examples/interop/README.md` (**38** elements, demo row, preview URL).
- Updated `packages/wc/README.md` (**38** elements, exports table, snippets, demo link).
- Updated `packages/mp/README.md` (**50** SFCs, `./relative-time` export, category counts `17 / 15 / 14 / 4`, usage snippet).

## Verification
- `pnpm exec tsx scripts/verify-md-links.ts` passed (**121 relative markdown link(s)**).
- Static scans confirmed zero `backdrop-filter:` in `examples/interop/*.html` and zero physical `margin/padding/border-left/right` in `examples/interop/reorder-and-fieldset-demo.html`.
