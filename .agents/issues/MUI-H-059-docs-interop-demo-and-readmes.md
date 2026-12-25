# MUI-H-059: Interop Demo & README Sync

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `examples/interop/readmore-password-demo.html` demonstrating `<mk-wc-read-more>` (line-clamp collapse/expand toggle, `aria-controls`, `mk-toggle` event log, disabled toggle) and `<mk-wc-password-strength>` (live `<input>` scoring, common-password / fair / very-strong sample buttons, `data-level`/`data-score`/`aria-valuenow` log) styled with `design-packs/sculpted-solid/dist/index.css` (zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`, safe DOM APIs, valid `--mk-solid-*` tokens).
- Updated `examples/interop/README.md` (**40** elements, demo row, preview URL).
- Updated `packages/wc/README.md` (**40** elements, exports table, snippets, demo link).
- Updated `packages/mp/README.md` (**54** SFCs, `./password-strength` export, category counts `19 / 15 / 16 / 4`, usage snippet).

## Verification
- `pnpm exec tsx scripts/verify-md-links.ts` passed (**124 relative markdown link(s)**).
- Static scans confirmed zero `backdrop-filter:` in `examples/interop/*.html` and zero physical `margin/padding/border-left/right` in `examples/interop/readmore-password-demo.html`.
