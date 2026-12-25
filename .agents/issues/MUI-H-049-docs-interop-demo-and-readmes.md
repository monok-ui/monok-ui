# MUI-H-049: Interop Demo & README Sync

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `examples/interop/breadcrumbs-tags-demo.html` demonstrating `<mk-wc-breadcrumbs>` (live `max-items` collapse & expand-all) and `<mk-wc-tag-input>` (IME-safe Enter/comma/paste, `Backspace` remove-last, bulk add, `max-tags="6"`, safe DOM pill rendering) styled with `design-packs/sculpted-solid/dist/index.css` (zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`).
- Updated `examples/interop/README.md` (**36** elements + demo table row + preview URL).
- Updated `packages/wc/README.md` (**36** elements + exports table + usage snippets + demo link).
- Updated `packages/mp/README.md` (**46** SFCs + `./tag-input` export + Controls & Forms count `17` + example snippet).

## Verification
- `pnpm exec tsx scripts/verify-md-links.ts` passed (**120 relative markdown link(s)**).
- Static scans confirmed zero `backdrop-filter:` in `examples/interop/*.html` and zero physical `margin/padding/border-left/right` in `examples/interop/breadcrumbs-tags-demo.html`.
