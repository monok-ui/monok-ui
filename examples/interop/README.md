# Tier-2 Light DOM Interop Examples

These examples demonstrate how **Monok UI** integrates with Svelte 5, SolidJS, Astro, and plain HTML via `@monok-ui/wc` without adopting Shadow DOM.

## Why Zero-Shadow-DOM Light DOM?

Every element in `@monok-ui/wc` is a **non-destructive Light DOM enhancer**:

1. **Direct CSS & Token Inheritance**: Design Pack stylesheets (`@monok-ui/design-sculpted-solid`, `@monok-ui/design-editorial`, `@monok-ui/design-liquid-glass`) target `[data-scope]` and `[data-part]` attributes directly — no `::part()` piercing or duplicated sheets inside shadow roots.
2. **Framework-Owned DOM Identity**: Custom elements never call `innerHTML = ''`, move, wrap, or delete child nodes. Svelte 5 Runes, SolidJS signals, Angular Hydration, and Astro static HTML keep full ownership of every child element and text node.
3. **SSR-Safe Imports**: Classes inherit from `SafeHTMLElement` and guard `customElements` access, so importing `@monok-ui/wc` in Node/SSR never throws.
4. **Bundler-Safe Registration**: `@monok-ui/wc/package.json` declares `"sideEffects": ["**/*register.js", "**/*.css"]` so tree-shaking never strips `/*-register` imports.
5. **Predictable Event Contract**: Controlled attributes (`value`, `checked`, `open`, `step`) reflect host-owned state; user actions emit `mk-change`, `mk-press`, `mk-open-change`, `confirm`, `cancel`, `stepchange`, `undo`, or `redo` without silently mutating host-controlled state.
6. **Zero `backdrop-filter` Demos**: Interop HTML examples consume `design-packs/sculpted-solid/dist/index.css` directly with zero `backdrop-filter` rules.

## Files

| File | Stack | Elements Shown |
| :--- | :--- | :--- |
| `svelte5-example.svelte` | Svelte 5 Runes (`$state`, `$derived`) | `mk-wc-button`, `mk-wc-switch`, `mk-wc-dialog` |
| `solid-example.tsx` | SolidJS (`createSignal`) | `mk-wc-tabs`, `mk-wc-slider`, `mk-wc-rating` |
| `astro-example.astro` | Astro static island + module `<script>` | `mk-wc-accordion`, `mk-wc-tooltip` |
| `vanilla-html-example.html` | Standalone HTML + ES modules (no build step) | `mk-wc-button`, `mk-wc-switch`, `mk-wc-progress`, `mk-wc-number-input`, `mk-wc-countdown`, `mk-wc-alert-dialog` |
| `wizard-and-errors-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RTL-ready) | `mk-wc-error-summary`, `mk-wc-kbd-shortcut`, `mk-wc-wizard`, `mk-wc-metric-tile` |
| `toolbar-meter-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RTL arrow mirroring) | `mk-wc-meter`, `mk-wc-toolbar` |
| `breadcrumbs-tags-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, live `max-items` collapse & IME-safe paste) | `mk-wc-breadcrumbs`, `mk-wc-tag-input` |
| `reorder-and-fieldset-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, `aria-describedby` linking & WCAG 2.5.7 reorder) | `mk-wc-fieldset`, `mk-wc-reorder-list` |
| `readmore-password-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, line-clamp toggle & live `0..4` password strength meter) | `mk-wc-read-more`, `mk-wc-password-strength` |
| `callout-timefield-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, cancelable `mk-close`, RTL arrows & malformed-value ignore) | `mk-wc-callout`, `mk-wc-time-field` |
| `search-swatch-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, IME-safe Enter/Escape clear, RTL swatch grid & disabled skip) | `mk-wc-search-field`, `mk-wc-color-swatch-picker` |
| `rail-rangeslider-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, adaptive mode toggle, RTL compact arrows, dual-thumb `insetInlineStart` & `min-distance`) | `mk-wc-navigation-rail`, `mk-wc-range-slider` |
| `angleslider-gridlist-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, 12-o'clock clockwise pointer dial, wrap/clamp/readonly, `Shift+Arrow` range select, `Ctrl/Cmd+A`, typeahead & inner-focus) | `mk-wc-angle-slider`, `mk-wc-grid-list` |
| `stopwatch-shortcut-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, `MM:SS.cc` lap deltas, IME-safe shortcut capture, `Mod` conflict detection & mac/other labels) | `mk-wc-stopwatch`, `mk-wc-shortcut-recorder` |
| `splitbutton-cooldown-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, primary action + `ArrowDown`/`Escape` dropdown menu, cooldown timer & interval cleanup) | `mk-wc-split-button`, `mk-wc-countdown-button` |
| `disclosure-inlineconfirm-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, `allows-multiple` disclosure group preserving panel IDs, two-step `idle → armed → confirmed` with `250ms` guard & `Escape` cancel) | `mk-wc-disclosure-group`, `mk-wc-inline-confirm` |
| `marquee-colorarea-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, hover/toggle marquee with `reverse` & `reduced-motion`, 2D color area with RTL arrows, `Shift+Arrow` coarse steps & logical `insetInlineStart`/`insetBlockEnd`) | `mk-wc-marquee`, `mk-wc-color-area` |
| `segment-jsontree-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RTL-mirrored radiogroup with disabled skipping & roving `tabindex`, expandable JSON tree syncing `aria-expanded` & `hidden` without deleting DOM nodes) | `mk-wc-segment-group`, `mk-wc-json-tree` |
| `copy-steps-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, `idle → copied | error` clipboard feedback with `aria-live="polite"`, linear/non-linear progressbar with logical `inlineSize` fill & `done|current|upcoming` states) | `mk-wc-copy-feedback`, `mk-wc-steps-progress` |
| `scrollspy-actionbar-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, scroll-spy `aria-current="location"` with short trailing bottom-snap & bulk-selection action bar auto-hide/clear) | `mk-wc-scroll-spy`, `mk-wc-action-bar` |
| `sticky-stepper-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, asymmetric scroll hysteresis `enter-px`/`exit-px` & linear-guarded stepper nav with disabled skipping) | `mk-wc-sticky-header`, `mk-wc-stepper-nav` |
| `filesize-chord-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, IEC/SI tabular byte formatting & non-destructive mac/other chord keycaps) | `mk-wc-file-size`, `mk-wc-shortcut-chord` |
| `masked-queue-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, PII/secret redaction toggle & FIFO queue failure status clamping) | `mk-wc-masked-value`, `mk-wc-queue-status` |
| `slug-pager-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, URL slug sanitization/prefixing & deterministic page-slice range readout) | `mk-wc-slug-preview`, `mk-wc-page-slice` |
| `csv-ratio-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, OWASP formula neutralization & finite WHATWG meter ratio clamping) | `mk-wc-csv-preview`, `mk-wc-quota-ratio` |
| `duration-semver-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, humanized ms durations with exact tooltip & SemVer 2.0.0 dimmed `+build` metadata) | `mk-wc-duration-badge`, `mk-wc-version-badge` |
| `json-pointer-link-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RFC 6901 JSON Pointer unescaping/validation & safe external link `rel` / scheme guard) | `mk-wc-json-path-pill`, `mk-wc-external-link` |
| `encoded-token-nonce-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, zero-`Buffer` Base64URL UTF-8 codec & W3C CSP Level 3 128-bit nonce validator) | `mk-wc-encoded-token-pill`, `mk-wc-csp-nonce-badge` |
| `input-group-spinner-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, non-destructive prefix/suffix/clear input-group & delayed polite spinner) | `mk-wc-input-group`, `mk-wc-spinner` |
| `button-group-http-cache-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, roving-focus button-group & directive-list no-store cache badge) | `mk-wc-button-group`, `mk-wc-http-cache-badge` |
| `etag-mime-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, quote-aware weak ETag matcher & active-content MIME inline guard) | `mk-wc-etag-status-pill`, `mk-wc-mime-type-badge` |
| `accept-lang-origin-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RFC 9110 `Accept-Language` negotiator & strict W3C `Origin` trust badge) | `mk-wc-accept-language-badge`, `mk-wc-origin-trust-badge` |
| `csp-range-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, W3C CSP Level 3 auditor & RFC 9110 byte-range badge) | `mk-wc-csp-audit-badge`, `mk-wc-range-header-badge` |
| `link-encoding-demo.html` | Standalone HTML + ES modules (zero `backdrop-filter`, RFC 8288 `Link:` parser & RFC 9110 §12.5.3 `Accept-Encoding` negotiator) | `mk-wc-link-rel-badge`, `mk-wc-encoding-badge` |

## All Available `@monok-ui/wc` Elements (90 Total)

Every element ships a class export (`@monok-ui/wc/<name>`) and an auto-register side-effect module (`@monok-ui/wc/<name>/register`):

- **Actions & Form Controls**: `mk-wc-button`, `mk-wc-button-group`, `mk-wc-split-button`, `mk-wc-countdown-button`, `mk-wc-inline-confirm`, `mk-wc-action-bar`, `mk-wc-switch`, `mk-wc-checkbox`, `mk-wc-segment-group`, `mk-wc-slider`, `mk-wc-range-slider`, `mk-wc-angle-slider`, `mk-wc-color-area`, `mk-wc-rating`, `mk-wc-number-input`, `mk-wc-password-input`, `mk-wc-password-strength`, `mk-wc-search-field`, `mk-wc-input-group`, `mk-wc-color-swatch-picker`, `mk-wc-shortcut-recorder`, `mk-wc-copy-button`, `mk-wc-copy-feedback`, `mk-wc-editable`, `mk-wc-fieldset`, `mk-wc-tag-input`, `mk-wc-time-field`, `mk-wc-history-controls`, `mk-wc-toolbar`, `mk-wc-reorder-list`, `mk-wc-read-more`
- **Navigation & Multi-Step**: `mk-wc-tabs`, `mk-wc-accordion`, `mk-wc-disclosure-group`, `mk-wc-breadcrumbs`, `mk-wc-external-link`, `mk-wc-navigation-rail`, `mk-wc-sticky-header`, `mk-wc-scroll-spy`, `mk-wc-grid-list`, `mk-wc-carousel`, `mk-wc-marquee`, `mk-wc-wizard`, `mk-wc-stepper-nav`, `mk-wc-steps-bar`, `mk-wc-steps-progress`, `mk-wc-scroll-area`
- **Display & Feedback**: `mk-wc-badge`, `mk-wc-tag`, `mk-wc-avatar-group`, `mk-wc-progress`, `mk-wc-meter`, `mk-wc-quota-ratio`, `mk-wc-queue-status`, `mk-wc-page-slice`, `mk-wc-countdown`, `mk-wc-stopwatch`, `mk-wc-spinner`, `mk-wc-duration-badge`, `mk-wc-version-badge`, `mk-wc-json-path-pill`, `mk-wc-encoded-token-pill`, `mk-wc-csp-nonce-badge`, `mk-wc-csp-audit-badge`, `mk-wc-range-header-badge`, `mk-wc-link-rel-badge`, `mk-wc-encoding-badge`, `mk-wc-http-cache-badge`, `mk-wc-etag-status-pill`, `mk-wc-mime-type-badge`, `mk-wc-accept-language-badge`, `mk-wc-origin-trust-badge`, `mk-wc-file-size`, `mk-wc-masked-value`, `mk-wc-slug-preview`, `mk-wc-csv-preview`, `mk-wc-timeline`, `mk-wc-code-block`, `mk-wc-json-tree`, `mk-wc-notice-bar`, `mk-wc-callout`, `mk-wc-empty-state`, `mk-wc-live-region`, `mk-wc-error-summary`, `mk-wc-kbd-shortcut`, `mk-wc-shortcut-chord`, `mk-wc-metric-tile`
- **Overlays**: `mk-wc-dialog`, `mk-wc-alert-dialog`, `mk-wc-tooltip`

See [`packages/wc/README.md`](../../packages/wc/README.md) for the complete subpath export table and usage snippets.

## Previewing the Standalone HTML Demos

Build `@monok-ui/wc` (if not already built), serve the repository root over HTTP so relative ES module imports resolve, and open either demo:

```sh
pnpm --filter @monok-ui/wc run build
npx serve .
# http://localhost:3000/examples/interop/vanilla-html-example.html
# http://localhost:3000/examples/interop/wizard-and-errors-demo.html
# http://localhost:3000/examples/interop/toolbar-meter-demo.html
# http://localhost:3000/examples/interop/breadcrumbs-tags-demo.html
# http://localhost:3000/examples/interop/reorder-and-fieldset-demo.html
# http://localhost:3000/examples/interop/readmore-password-demo.html
# http://localhost:3000/examples/interop/callout-timefield-demo.html
# http://localhost:3000/examples/interop/search-swatch-demo.html
# http://localhost:3000/examples/interop/rail-rangeslider-demo.html
# http://localhost:3000/examples/interop/angleslider-gridlist-demo.html
# http://localhost:3000/examples/interop/stopwatch-shortcut-demo.html
# http://localhost:3000/examples/interop/splitbutton-cooldown-demo.html
# http://localhost:3000/examples/interop/disclosure-inlineconfirm-demo.html
# http://localhost:3000/examples/interop/marquee-colorarea-demo.html
# http://localhost:3000/examples/interop/segment-jsontree-demo.html
# http://localhost:3000/examples/interop/copy-steps-demo.html
# http://localhost:3000/examples/interop/scrollspy-actionbar-demo.html
# http://localhost:3000/examples/interop/sticky-stepper-demo.html
# http://localhost:3000/examples/interop/filesize-chord-demo.html
# http://localhost:3000/examples/interop/masked-queue-demo.html
# http://localhost:3000/examples/interop/slug-pager-demo.html
# http://localhost:3000/examples/interop/csv-ratio-demo.html
# http://localhost:3000/examples/interop/duration-semver-demo.html
# http://localhost:3000/examples/interop/json-pointer-link-demo.html
# http://localhost:3000/examples/interop/encoded-token-nonce-demo.html
# http://localhost:3000/examples/interop/input-group-spinner-demo.html
# http://localhost:3000/examples/interop/button-group-http-cache-demo.html
# http://localhost:3000/examples/interop/etag-mime-demo.html
# http://localhost:3000/examples/interop/accept-lang-origin-demo.html
# http://localhost:3000/examples/interop/csp-range-demo.html
# http://localhost:3000/examples/interop/link-encoding-demo.html
```

> Direct `file://` URLs block ES module imports in browsers due to CORS; always serve over HTTP.
