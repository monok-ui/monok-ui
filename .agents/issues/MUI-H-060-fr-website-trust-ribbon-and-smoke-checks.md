# MUI-H-060: Website Trust/Scope Ribbon & 243 Smoke Checks

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added compact `#trust-ribbon` inside `website/index.html`, styled with logical CSS and `@media (forced-colors: active)` (zero `backdrop-filter`) in `website/styles.css`, highlighting:
  - `MIT` (`100% open source`)
  - `0 install scripts` (`Zero postinstall hooks`)
  - `No Charts / Rich-Text` (`Explicitly out of scope`)
  - `7 Gates PASS` (`Automated checks verified`)
- Localized `#trust-ribbon` across `EN / 中文 / العربية` inside `website/app.js` using strictly safe `textContent` updates (zero `innerHTML`/`outerHTML`).
- Updated `#pack-compare-strip` counts to match live dist artifacts (`Sculpted Solid`: `26`, `Editorial`: `22`, `Liquid Glass`: `21`) across HTML, `app.js` locales, and `smoke-check.mjs`.
- Linked `../examples/interop/readmore-password-demo.html` inside `#live-galleries`.
- Extended `website/smoke-check.mjs` to cover `#trust-ribbon` items & localization, the new demo link, policy/a11y/safe-DOM checks on `readmore-password-demo.html`, and updated live dist counts (**243 passing checks**, exceeding `>= 235`).

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**243 checks**).
- Static scans confirmed zero `backdrop-filter:` in `website/styles.css` and zero `innerHTML`/`outerHTML` in `website/app.js`.
