# Tier-2 Light DOM Interop Examples

These examples demonstrate how **Monok UI** integrates with Svelte 5, SolidJS, Astro, and plain HTML via `@monok-ui/wc` without adopting Shadow DOM.

## Why Zero-Shadow-DOM Light DOM?

Every element in `@monok-ui/wc` is a **non-destructive Light DOM enhancer**:

1. **Direct CSS & Token Inheritance**: Design Pack stylesheets (`@monok-ui/design-sculpted-solid`, `@monok-ui/design-editorial`, `@monok-ui/design-liquid-glass`) target `[data-scope]` and `[data-part]` attributes directly — no `::part()` piercing or duplicated sheets inside shadow roots.
2. **Framework-Owned DOM Identity**: Custom elements never call `innerHTML = ''`, move, wrap, or delete child nodes. Svelte 5 Runes, SolidJS signals, Angular Hydration, and Astro static HTML keep full ownership of every child element and text node.
3. **SSR-Safe Imports**: Classes inherit from `SafeHTMLElement` and guard `customElements` access, so importing `@monok-ui/wc` in Node/SSR never throws.
4. **Bundler-Safe Registration**: `@monok-ui/wc/package.json` declares `"sideEffects": ["**/*register.js", "**/*.css"]` so tree-shaking never strips `/*-register` imports.
5. **Predictable Event Contract**: Controlled attributes (`value`, `checked`, `open`) reflect host-owned state; user actions emit `mk-change`, `mk-press`, `mk-open-change`, `confirm`, or `cancel` without silently mutating host-controlled state.

## Files

| File | Stack | Elements Shown |
| :--- | :--- | :--- |
| `svelte5-example.svelte` | Svelte 5 Runes (`$state`, `$derived`) | `mk-wc-button`, `mk-wc-switch`, `mk-wc-dialog` |
| `solid-example.tsx` | SolidJS (`createSignal`) | `mk-wc-tabs`, `mk-wc-slider`, `mk-wc-rating` |
| `astro-example.astro` | Astro static island + module `<script>` | `mk-wc-accordion`, `mk-wc-tooltip` |
| `vanilla-html-example.html` | Standalone HTML + ES modules (no build step) | `mk-wc-button`, `mk-wc-switch`, `mk-wc-progress`, `mk-wc-number-input`, `mk-wc-countdown`, `mk-wc-alert-dialog` |

## Previewing `vanilla-html-example.html`

Build `@monok-ui/wc` (if not already built), serve the repository root over HTTP so relative ES module imports resolve, and open the example:

```sh
pnpm --filter @monok-ui/wc run build
npx serve .
# Open http://localhost:3000/examples/interop/vanilla-html-example.html
```

> Direct `file://` URLs block ES module imports in browsers due to CORS; always serve over HTTP.
