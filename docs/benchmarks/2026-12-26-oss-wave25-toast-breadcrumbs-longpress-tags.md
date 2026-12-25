# Wave 25 OSS Benchmark: Sonner Promise/Dedupe, Breadcrumbs, Fieldset, LongPress & TagInput

- **Date**: 2026-12-26
- **Issue**: `MUI-P-114`
- **Referenced Projects**: Sonner, React Aria (`Breadcrumbs`, `useLongPress`), Base UI (`Fieldset`, `PreviewCard`), Mantine/Chakra `TagsInput`, WCAG 2.2.1 (Timing Adjustable)

## Key Findings

1. **Toast Async Lifecycle & Spam Protection (`Sonner`, WCAG 2.2.1)**
   - Beyond hover/focus + visibility pausing (already in Monok `toast.ts`), production toast stacks need:
     - In-place **`UPDATE`** (preserving visible stack order and timer reset semantics)
     - **`enqueuePromiseToast`**: starts a persistent `durationMs: 0` loading toast, then resolves/rejects cleanly into the same `id`
     - Optional **deduplication** (`dedupe: true`) incrementing `count` on matching `tone + title` instead of flooding `maxVisible` and evicting older warnings.

2. **Overflow-Aware Breadcrumbs (`React Aria`, WAI-ARIA APG)**
   - `<nav aria-label="Breadcrumb"><ol>` with `aria-current="page"` on the final non-link item.
   - When paths exceed `maxItems`, deterministic collapsing preserves leading root item(s) (`itemsBeforeCollapse`) + ellipsis marker + trailing context (`itemsAfterCollapse`).

3. **Accessible LongPress Gesture (`React Aria useLongPress`)**
   - Touch/pointer holds trigger context menus or previews, but must cancel cleanly on pointer drift (`maxMovePx`, preventing false triggers during scroll) and clear timers on unmount.
   - Keyboard users always keep an explicit alternative (`Shift+F10` / `ContextMenu` / action button).

4. **Grouped Form Semantics (`Base UI Fieldset`)**
   - Native `<fieldset>` + `<legend>` associates a group caption with every nested checkbox, radio, or text control for screen readers.

5. **Tokenized TagInput (`Mantine`, `Chakra v3`)**
   - Supports delimiter keys (comma/Enter with CJK IME guard), multi-value paste splitting, case-insensitive deduplication, `maxTags` clamping, and direct remove buttons (`aria-label="Remove <tag>"`).

## Wave 25 Deliverables (`MUI-P-114..119`)

- Hardened `@monok-ui/core/toast` (`UPDATE`, `dedupe`, `count`, `enqueuePromiseToast`)
- 3 new `@monok-ui/core` subpaths (`./breadcrumbs`, `./long-press`, `./tag-input` — **63 named subpaths / 64 exports**)
- React/Vue/Angular/RN `wave25` adapters (**32** standalone Angular components, RN `Meter` & `Breadcrumbs`)
- Conformance suite `goal-w25-toast-breadcrumbs-longpress-tags.test.ts`
- 3 MIT manifests (`@monok/breadcrumbs-fieldset`, `@monok/tag-input`, `@monok/long-press`)
