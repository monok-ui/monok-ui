# OSS Benchmark — Wave 36 (Notification Inbox, AI Streaming Buffer, PricingTier)

- **Date:** 2026-12-26
- **Issue:** `MUI-P-182`
- **Scope check:** Zero charts/data-viz engines, zero rich-text editors, zero `backdrop-filter` defaults.

## Primary Sources Reviewed

1. **Linear Inbox & Novu Inbox (`@novu/react` / `@novu/js`)**
   - Modern notification centers support fast `all` / `unread` / `archived` tabs, single-item `markRead`/`markUnread`, `markAllRead`, `archive` with single-step undo (`undoArchive`), and live unread badge count — all zero-DOM and decoupled from transport/backend.
   - **Monok UI decision (`MUI-P-183`):** Add zero-DOM `notification-inbox.ts` machine with memoized `visibleItems` projection.

2. **AI / Agent Streaming UX (Token Coalescing + Reduced Motion)**
   - Streaming LLMs emit high-frequency tiny chunks; buffering into a pure token-coalescing state machine with `reducedMotion` instant flush avoids excessive layout thrashing while preserving pause/resume/cancel semantics.
   - **Monok UI decision (`MUI-P-183`):** Add zero-DOM `streaming-buffer.ts` controller.

3. **Open Marketplace Templates (`@community/pricing-tier`)**
   - **Monok UI decision (`MUI-P-184`):** Add **8th** independent `@community/*` template (`@community/pricing-tier`: Sculpted Solid plan card, tabular billing cycle price, feature checklist, highlighted badge, safe CTA).
