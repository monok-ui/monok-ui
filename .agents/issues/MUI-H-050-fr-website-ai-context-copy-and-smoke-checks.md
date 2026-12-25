# MUI-H-050: Website Detail Modal AI Context Copy & 200+ Smoke Checks

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `#copy-ai-context-btn` inside the component detail modal (`website/index.html` + `website/app.js`), copying a structured snippet (`id`, `name`, `designPack`, `useWhen`, `avoidWhen`, `targets`, `install`) via a shared `copyTextToClipboard()` helper (using logical `insetInlineStart` on the hidden textarea fallback).
- Localized `#copy-ai-context-btn`, copied label, success toast, and error toast across `EN / 中文 / العربية` using `textContent` / safe DOM APIs only (zero `innerHTML`/`outerHTML`).
- Linked `../examples/interop/breadcrumbs-tags-demo.html` in `#live-galleries`.
- Extended `website/smoke-check.mjs` to assert `#copy-ai-context-btn`, `buildAiContextSnippet`, localized EN/ZH/AR copy strings & toast, and `breadcrumbs-tags-demo.html` existence, assets, module imports, zero `backdrop-filter`, logical CSS, and `@media (forced-colors: active)` (**204 passing checks**, meeting `>= 200`).

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**204 checks**).
- Static scans confirmed zero `backdrop-filter:` in `website/styles.css` and zero `innerHTML`/`outerHTML` in `website/app.js`.
