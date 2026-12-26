# MUI-P-402: Fix transparent marketplace modal panels, missing `data-scope` attributes, and duplicate `React / web` target labels

- Type: `bug`
- Status: `closed`
- Owner: Parent
- Commit: `pending-commit`

## Problem (User Report + Screenshot)
On `https://monok-ui.github.io/marketplace/website/` with `#detail-modal` open for `@monok/accept-language`:
1. All three modal panels (`#detail-modal`, `#request-modal`, `#shortcuts-modal`) rendered completely transparent (no opaque background, border, radius, or shadow), bleeding directly over the dimmed catalog grid.
   - Root cause: `design-packs/sculpted-solid/src/styles/dialog.css` targets `[data-scope="dialog"][data-part="content"]`, `[data-part="title"]`, and `[data-part="description"]`, but `website/index.html` only placed `data-scope="dialog"` on the outer backdrop. The same missing `data-scope` issue affected `input` (`#search-field`, `#search-input`, `#search-clear`), `list-group` rows (`.mk-request-row`, `.mk-shortcut-row`, JS-generated `.mk-ai-row`), and `toast` items/close buttons.
2. `@monok/accept-language` (and 35 other manifests) displayed duplicate `React / web` pills and table rows because `core-es2022` entries carry `target: { framework: "react", platform: "web" }` alongside `react-web`.
3. `.mk-section-head` used `align-items: baseline`, pushing `#copy-ai-context-btn` downward over the top edge of `.mk-ai-list`.

## Fix Plan
- Add matching `data-scope` attributes in `website/index.html` (`dialog`, `input`, `list-group`) and `website/app.js` (`list-group`, `toast`).
- Declare explicit opaque `background`, `border`, `border-radius`, `color`, and `box-shadow` on all three modal panels in `website/styles.css` as defense-in-depth, and switch `.mk-section-head` to `align-items: center`. Add `#search-clear[hidden] { display: none; }`.
- Disambiguate `core-*` and duplicate `framework/platform` implementations in `website/app.js` (`Core / ES2022`, `Core (ES2022)` + `@monok-ui/core/<subpath>`, `universal` platform label, `pnpm add @monok-ui/core`, unique `impl.id` disambiguation for multi-entry RN targets).
- Add regression assertions in `website/smoke-check.mjs`.
- Rebuild/verify, push `monok-ui`, and immediately run `monok-ui-docs` `sync:assets` + build + push so `https://monok-ui.github.io/marketplace/website/` updates live.
