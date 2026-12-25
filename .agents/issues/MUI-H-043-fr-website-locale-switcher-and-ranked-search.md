# MUI-H-043: Website Locale Switcher (`EN / 中文 / العربية`) & Ranked Search

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added compact `#locale-switcher` (`EN / 中文 / العربية`) segmented radiogroup in `website/index.html` and `website/app.js` with `localStorage` persistence (`try/catch`), localizing key UI chrome (hero copy, stat labels, community toggle, live galleries label, search placeholder/label/clear, filter labels, tier legend title, reset buttons, shortcuts modal, request CTA/title, empty state, and result counts) via safe `textContent` updates only (zero `innerHTML`/`outerHTML`).
- Configured Arabic (`ar`) selection to auto-set `document.documentElement.dir = 'rtl'` while allowing the existing LTR/RTL toggle to override explicitly (and preserving explicit `savedDir` across reloads).
- Added ranked search sorting (`scoreSearchMatch`) in `website/app.js`: exact id/slug/name match > prefix match > tag/feature/summary/framework substring match, tie-breaking alphabetically by name then id.
- Added `.mk-locale-switcher [data-locale="ar"] { unicode-bidi: isolate; }` in `website/styles.css` (strictly logical CSS, zero `backdrop-filter`, `@media (forced-colors: active)` preserved) and linked `toolbar-meter-demo.html` in Live Galleries.
- Added assertions for `#locale-switcher`, locale persistence / Arabic auto-RTL, ranked search, and `toolbar-meter-demo.html` to `website/smoke-check.mjs`.

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**189 checks**).
- Zero `innerHTML`/`outerHTML` in `website/app.js`; zero `backdrop-filter:` in `website/styles.css`.
