# MUI-H-023: Light DOM Web Components — Carousel, Timeline, CodeBlock, PasswordInput

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 4 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (bringing `@monok-ui/wc` to 22 custom elements):
  - `mk-wc-carousel` (`carousel.ts` / `carousel-register.ts`): prev/next buttons, dot indicators, slide visibility, `loop`, `index`, RTL-aware `ArrowLeft`/`ArrowRight` + `Home`/`End` keyboard navigation, and `change` CustomEvent.
  - `mk-wc-timeline` (`timeline.ts` / `timeline-register.ts`): `role="list"`/`role="listitem"` ARIA wiring, `orientation`, `data-status` sync, and CSS `order`-based `reverse` without reordering DOM nodes.
  - `mk-wc-code-block` (`code-block.ts` / `code-block-register.ts`): plain monospace snippet enhancer reading `value` or `[data-part="code"]` `textContent`, safe `navigator.clipboard` with `execCommand` fallback, timed `copied` state, `copy` CustomEvent, and `wrap` toggle (`data-wrap` + optional `[data-part="wrap-toggle"]`).
  - `mk-wc-password-input` (`password-input.ts` / `password-input-register.ts`): links `[data-part="input"]` and `[data-part="toggle"]`, switches `password` ↔ `text`, syncs `aria-pressed` & `data-visible`, and emits `visibilitychange`.
- Guarded every `attributeChangedCallback` with `if (!this.isConnected) return;`.
- Exported all classes, types, and `/register` entrypoints in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added unit tests in `packages/wc/src/wc.test.ts` covering disconnected guards, DOM preservation, RTL keyboard nav, clipboard/fallback copy, wrap toggle, reverse order, and password toggle.
