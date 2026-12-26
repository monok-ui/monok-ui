# `@monok-ui/design-editorial`

Zero-blur Editorial ink & serif Design Pack for Monok UI (`0.3.0`, MIT).

## Design Language

- **Scope attribute**: `data-mk-design="editorial"`
- **Presets & modes**: `ink` (default) in `light` and `dark`
- **Token prefix**: strictly isolated `--mk-editorial-*` CSS custom properties
- **Surface philosophy**: zero `backdrop-filter`, zero corner radii (`0px`), crisp hairlines (`rgba(17, 17, 17, 0.12)` light / `rgba(250, 249, 246, 0.14)` dark), flat card elevation, and serif display typography (`"Instrument Serif", Georgia, "Times New Roman", serif`)
- **Motion safety**: dual-layer button roll-up transform respects `@media (prefers-reduced-motion: reduce)`
- **CSS cascade**: wrapped in `@layer monok.tokens` and `@layer monok.components` so it coexists safely alongside `sculpted-solid` and `liquid-glass` on the same page

## Subpath Exports

| Export | Output File |
| :--- | :--- |
| `@monok-ui/design-editorial/index.css` | `./dist/index.css` (layers + tokens + all 72 components) |
| `@monok-ui/design-editorial/tokens.css` | `./dist/tokens.web.css` |
| `@monok-ui/design-editorial/tokens.json` | `./dist/tokens.native.json` |
| `@monok-ui/design-editorial/button.css` | `./dist/button.css` |
| `@monok-ui/design-editorial/card.css` | `./dist/card.css` |
| `@monok-ui/design-editorial/tabs.css` | `./dist/tabs.css` |
| `@monok-ui/design-editorial/accordion.css` | `./dist/accordion.css` |
| `@monok-ui/design-editorial/input.css` | `./dist/input.css` |
| `@monok-ui/design-editorial/badge.css` | `./dist/badge.css` |
| `@monok-ui/design-editorial/dialog.css` | `./dist/dialog.css` |
| `@monok-ui/design-editorial/toast.css` | `./dist/toast.css` |
| `@monok-ui/design-editorial/carousel.css` | `./dist/carousel.css` |
| `@monok-ui/design-editorial/timeline.css` | `./dist/timeline.css` |
| `@monok-ui/design-editorial/code-block.css` | `./dist/code-block.css` |
| `@monok-ui/design-editorial/editable.css` | `./dist/editable.css` |
| `@monok-ui/design-editorial/empty-state.css` | `./dist/empty-state.css` |
| `@monok-ui/design-editorial/error-summary.css` | `./dist/error-summary.css` |
| `@monok-ui/design-editorial/meter.css` | `./dist/meter.css` |
| `@monok-ui/design-editorial/toolbar.css` | `./dist/toolbar.css` |
| `@monok-ui/design-editorial/breadcrumbs.css` | `./dist/breadcrumbs.css` |
| `@monok-ui/design-editorial/tag-input.css` | `./dist/tag-input.css` |
| `@monok-ui/design-editorial/fieldset.css` | `./dist/fieldset.css` |
| `@monok-ui/design-editorial/reorder-list.css` | `./dist/reorder-list.css` |
| `@monok-ui/design-editorial/read-more.css` | `./dist/read-more.css` |
| `@monok-ui/design-editorial/password-strength.css` | `./dist/password-strength.css` |
| `@monok-ui/design-editorial/callout.css` | `./dist/callout.css` |
| `@monok-ui/design-editorial/time-field.css` | `./dist/time-field.css` |
| `@monok-ui/design-editorial/search-field.css` | `./dist/search-field.css` |
| `@monok-ui/design-editorial/color-swatch-picker.css` | `./dist/color-swatch-picker.css` |
| `@monok-ui/design-editorial/navigation-rail.css` | `./dist/navigation-rail.css` |
| `@monok-ui/design-editorial/range-slider.css` | `./dist/range-slider.css` |
| `@monok-ui/design-editorial/angle-slider.css` | `./dist/angle-slider.css` |
| `@monok-ui/design-editorial/grid-list.css` | `./dist/grid-list.css` |
| `@monok-ui/design-editorial/stopwatch.css` | `./dist/stopwatch.css` |
| `@monok-ui/design-editorial/shortcut-recorder.css` | `./dist/shortcut-recorder.css` |
| `@monok-ui/design-editorial/split-button.css` | `./dist/split-button.css` |
| `@monok-ui/design-editorial/countdown-button.css` | `./dist/countdown-button.css` |
| `@monok-ui/design-editorial/disclosure-group.css` | `./dist/disclosure-group.css` |
| `@monok-ui/design-editorial/inline-confirm.css` | `./dist/inline-confirm.css` |
| `@monok-ui/design-editorial/marquee.css` | `./dist/marquee.css` |
| `@monok-ui/design-editorial/color-area.css` | `./dist/color-area.css` |
| `@monok-ui/design-editorial/segment-group.css` | `./dist/segment-group.css` |
| `@monok-ui/design-editorial/json-tree.css` | `./dist/json-tree.css` |
| `@monok-ui/design-editorial/copy-feedback.css` | `./dist/copy-feedback.css` |
| `@monok-ui/design-editorial/steps-progress.css` | `./dist/steps-progress.css` |
| `@monok-ui/design-editorial/scroll-spy.css` | `./dist/scroll-spy.css` |
| `@monok-ui/design-editorial/action-bar.css` | `./dist/action-bar.css` |
| `@monok-ui/design-editorial/sticky-header.css` | `./dist/sticky-header.css` |
| `@monok-ui/design-editorial/stepper-nav.css` | `./dist/stepper-nav.css` |
| `@monok-ui/design-editorial/file-size.css` | `./dist/file-size.css` |
| `@monok-ui/design-editorial/shortcut-chord.css` | `./dist/shortcut-chord.css` |
| `@monok-ui/design-editorial/masked-value.css` | `./dist/masked-value.css` |
| `@monok-ui/design-editorial/queue-status.css` | `./dist/queue-status.css` |
| `@monok-ui/design-editorial/slug-preview.css` | `./dist/slug-preview.css` |
| `@monok-ui/design-editorial/page-slice.css` | `./dist/page-slice.css` |
| `@monok-ui/design-editorial/csv-preview.css` | `./dist/csv-preview.css` |
| `@monok-ui/design-editorial/quota-ratio.css` | `./dist/quota-ratio.css` |
| `@monok-ui/design-editorial/duration-badge.css` | `./dist/duration-badge.css` |
| `@monok-ui/design-editorial/version-badge.css` | `./dist/version-badge.css` |
| `@monok-ui/design-editorial/json-path-pill.css` | `./dist/json-path-pill.css` |
| `@monok-ui/design-editorial/external-link.css` | `./dist/external-link.css` |
| `@monok-ui/design-editorial/encoded-token-pill.css` | `./dist/encoded-token-pill.css` |
| `@monok-ui/design-editorial/csp-nonce-badge.css` | `./dist/csp-nonce-badge.css` |
| `@monok-ui/design-editorial/input-group.css` | `./dist/input-group.css` |
| `@monok-ui/design-editorial/spinner.css` | `./dist/spinner.css` |
| `@monok-ui/design-editorial/button-group.css` | `./dist/button-group.css` |
| `@monok-ui/design-editorial/http-cache-badge.css` | `./dist/http-cache-badge.css` |
| `@monok-ui/design-editorial/etag-status-pill.css` | `./dist/etag-status-pill.css` |
| `@monok-ui/design-editorial/mime-type-badge.css` | `./dist/mime-type-badge.css` |
| `@monok-ui/design-editorial/accept-language-badge.css` | `./dist/accept-language-badge.css` |
| `@monok-ui/design-editorial/origin-trust-badge.css` | `./dist/origin-trust-badge.css` |
| `@monok-ui/design-editorial/csp-audit-badge.css` | `./dist/csp-audit-badge.css` |
| `@monok-ui/design-editorial/range-header-badge.css` | `./dist/range-header-badge.css` |
| `@monok-ui/design-editorial/link-rel-badge.css` | `./dist/link-rel-badge.css` |
| `@monok-ui/design-editorial/encoding-badge.css` | `./dist/encoding-badge.css` |

`package.json` sets `"sideEffects": ["**/*.css"]` so bundlers preserve CSS imports.

## Usage

```html
<link rel="stylesheet" href="design-packs/editorial/dist/index.css" />

<section data-mk-design="editorial" data-mk-preset="ink" data-mk-mode="light">
  <div data-scope="card" data-part="root">
    <h2 data-part="title">Autumn Issue</h2>
    <button type="button" data-scope="button" data-part="root">
      <span data-part="rollup-track">
        <span data-part="rollup-line">Read Essay</span>
        <span data-part="rollup-line" aria-hidden="true">Read Essay</span>
      </span>
    </button>
  </div>
</section>
```

## Build

Tokens compile from `tokens.json` via `@monok-ui/tokens`:

```sh
pnpm --filter @monok-ui/design-editorial run build
```

## License

MIT
