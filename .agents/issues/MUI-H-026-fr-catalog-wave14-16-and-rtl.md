# MUI-H-026: Marketplace Catalog Wave 14–16 Showcase & Live RTL Toggle

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added a live **`LTR / RTL`** segmented radiogroup toggle in `examples/marketplace-catalog.html` setting `document.documentElement.dir` (click + arrow-key navigation).
- Added interactive **Wave 14–16 Showcase** (`#wave14-16-showcase`) featuring `Editable` (IME-safe Enter commit guarding `isComposing` / `keyCode === 229`, Escape revert, blur commit, focus restore to preview), `EmptyState`, `LiveRegion` (polite/assertive announcer with repeat-message `\u200B` toggling), and `ScrollArea` (keyboard-focusable `tabindex="0"` viewport synced with `--mk-scroll-progress` and custom thumb geometry).
- Styled exclusively with `--mk-solid-*` tokens, logical directional CSS properties, and zero added `backdrop-filter` (the pre-existing `.glass-tray` rule remains isolated to the Liquid Glass demo card).
