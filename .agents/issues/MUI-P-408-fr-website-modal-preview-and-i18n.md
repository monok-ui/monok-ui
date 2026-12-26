# MUI-P-408: Add interactive preview stage, full EN/中文/العربية modal i18n, and dynamic Fallback column

- **Type:** fr
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## Problem (User Follow-up Screenshot)
After `MUI-P-402` fixed the transparent modal, opening `@community/ai-status-card` in `中文` mode revealed:
1. No live visual/interactive preview inside `#detail-modal`.
2. Half of `#detail-modal` stayed hardcoded in English (`INSTALL VIA CLI`, `View manifest JSON`, `Copy`, `AI METADATA`, `Use when`, `Avoid when`, `Composition`, `SPARSE TARGET MATRIX`, table headers, badges).
3. `SPARSE TARGET MATRIX` is internal jargon (rename to `Supported Platforms` / `支持平台` / `المنصات المدعومة`), and empty `Fallback` columns wasted horizontal space.
4. `monok add ...` gave no note that source/local CLI distribution applies before npm publication.

## Plan
- Add `#detail-preview` live interactive sandbox in `website/{index.html,styles.css,app.js}` (zero `innerHTML`, zero `backdrop-filter`, logical CSS, `forced-colors`).
- Localize all static detail modal labels, table headers, badges, and CLI hint across EN / 中文 / العربية.
- Hide the `Fallback` column dynamically when all rows lack fallback text.
- Add smoke checks in `website/smoke-check.mjs`.
