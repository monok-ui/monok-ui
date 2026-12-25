# Wave 15 OSS Benchmark: Missing Accessibility & Productivity Primitives

- **Date**: 2026-12-26
- **Issue**: `MUI-P-057`
- **Referenced Projects**: Mantine v8, Chakra UI v3, Ariakit, Vaul, cmdk

## Findings & Gaps Identified

1. **`Editable` / `InlineEdit`**
   - Most kits (`Chakra UI v3`, `Mantine`, `Ariakit`) leave inline rename/edit state transitions to ad-hoc composition, dropping focus restore, `Escape` revert, or CJK IME `Enter` guards.
   - **Monok Action**: Ship zero-DOM `createEditableMachine` (`@monok-ui/core/editable`) + IME-safe React/Vue/Angular components restoring focus to the preview trigger on commit/cancel.

2. **`LiveAnnouncer` / `LiveRegion`**
   - Libraries bake `aria-live` internally into toasts or comboboxes but rarely expose a reusable standalone announcer primitive with identical-message re-announcement.
   - **Monok Action**: Ship zero-DOM `createLiveAnnouncerMachine` (`@monok-ui/core/live-announcer`), SSR-safe DOM singleton `packages/dom/src/live-announcer.ts` (alternating `\u200B` so screen readers re-announce duplicate messages), and `<LiveRegion>` components.

3. **`ScrollArea` Thumb Geometry**
   - Native scrolling preserves keyboard navigation and momentum physics; custom scrollbars only need deterministic, zero-DOM thumb geometry (`computeScrollThumb`).
   - **Monok Action**: Ship pure math contract `@monok-ui/core/scroll-area` plus accessible wrappers retaining native overflow scrolling.

4. **`EmptyState` Semantic Heading Hierarchy**
   - Per Mantine v8's `<EmptyState>` documentation, hardcoding `<h3>` breaks page heading outlines.
   - **Monok Action**: Expose configurable heading `order` (`2..6`, default `3`) and `role="status"` / landmark semantics.
