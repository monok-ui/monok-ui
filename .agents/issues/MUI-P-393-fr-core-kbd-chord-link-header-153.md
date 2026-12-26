# MUI-P-393 — Core `kbd-chord` & `link-header` (151 -> 153 subpaths)

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Add zero-DOM ES2022 platform-aware `<kbd>` keycap formatter (`formatKbdChord`: macOS `⌘⌥⇧` vs Windows/Linux `Ctrl+Alt+Shift`) and RFC 8288 HTTP `Link:` pagination header parser (`parseLinkHeader`, `getPaginationLinks`) to `@monok-ui/core`.
