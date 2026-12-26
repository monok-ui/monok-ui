# MUI-P-410: Replace popup component modal with in-page detail view and add live inline previews on every catalog card

- **Type:** fr
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## User Request
"对啊, 都没组件预览, 而且没必要搞成 弹窗形式啊, 最好在列表就能有个组件的预览"

## Changes
1. Render a scoped mini visual preview (`.mk-card-preview`, pure DOM, zero `innerHTML`, zero nested buttons) inside every card in `#catalog-grid`, matching the item's `designPack` (`solid` / `editorial` / `glass`) and component type (AI status card, highlighted snippet, HSTS/Accept-Language/encoding pills, keyboard chord, skeleton bars, buttons, inputs, switches, meters, tabs, avatars, notices, native badges, or scoped card fallback).
2. Replace the fixed popup `#detail-modal` overlay with an in-page detail view (`#detail-view`) inside `<main>` (with `#catalog-view` hidden when inspecting, `#item=<id>` URL hash sync, `← Back to catalog` / `← 返回列表`, `← Prev` / `Next →`, full-width interactive `#detail-preview`, localized install/AI/platforms sections, and dynamic `Fallback` column hiding).
3. Update `website/smoke-check.mjs` regression guards to assert inline card previews and the in-page detail view.
