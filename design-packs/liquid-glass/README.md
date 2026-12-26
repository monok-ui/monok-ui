# `@monok-ui/design-liquid-glass`

Optional optical Liquid Glass Design Pack for Monok UI with specular inner highlights and graded solid fallbacks (`0.3.0`, MIT).

## Design Language

- **Scope attribute**: `data-mk-design="glass"`
- **Presets & modes**: `frost` (default) and `obsidian`, each in `light` and `dark`
- **Token prefix**: strictly isolated `--mk-glass-*` CSS custom properties
- **Optical effects**: `backdrop-filter: blur(var(--mk-glass-blur)) saturate(var(--mk-glass-saturate))` (`20px` blur, `180%` saturation) with specular top/bottom edge highlights
- **Graded fallbacks**: every translucent component stylesheet includes:
  - `@supports not (backdrop-filter: blur(1px))` → opaque `--mk-glass-solid-fallback-bg` / `--mk-glass-solid-fallback-border`
  - `@media (prefers-reduced-transparency: reduce)` → disables blur and uses high-contrast `--mk-glass-reduced-bg` / `--mk-glass-reduced-border`
  - `@media (forced-colors: active)` → disables blur (`backdrop-filter: none`) and maps colors to system keywords (`Canvas`, `CanvasText`, `ButtonText`, `Highlight`, `LinkText`, `GrayText`)
- **CSS cascade**: wrapped in `@layer monok.tokens` and `@layer monok.components` so it coexists cleanly alongside `sculpted-solid` and `editorial` on the same page

## Subpath Exports

| Export | Output File |
| :--- | :--- |
| `@monok-ui/design-liquid-glass/index.css` | `./dist/index.css` (layers + tokens + all 71 components) |
| `@monok-ui/design-liquid-glass/tokens.css` | `./dist/tokens.web.css` |
| `@monok-ui/design-liquid-glass/tokens.json` | `./dist/tokens.native.json` |
| `@monok-ui/design-liquid-glass/button.css` | `./dist/button.css` |
| `@monok-ui/design-liquid-glass/switch.css` | `./dist/switch.css` |
| `@monok-ui/design-liquid-glass/sheet.css` | `./dist/sheet.css` |
| `@monok-ui/design-liquid-glass/dock.css` | `./dist/dock.css` |
| `@monok-ui/design-liquid-glass/pill.css` | `./dist/pill.css` |
| `@monok-ui/design-liquid-glass/card.css` | `./dist/card.css` |
| `@monok-ui/design-liquid-glass/tabs.css` | `./dist/tabs.css` |
| `@monok-ui/design-liquid-glass/alert-dialog.css` | `./dist/alert-dialog.css` |
| `@monok-ui/design-liquid-glass/toast.css` | `./dist/toast.css` |
| `@monok-ui/design-liquid-glass/carousel.css` | `./dist/carousel.css` |
| `@monok-ui/design-liquid-glass/avatar-group.css` | `./dist/avatar-group.css` |
| `@monok-ui/design-liquid-glass/editable.css` | `./dist/editable.css` |
| `@monok-ui/design-liquid-glass/error-summary.css` | `./dist/error-summary.css` |
| `@monok-ui/design-liquid-glass/meter.css` | `./dist/meter.css` |
| `@monok-ui/design-liquid-glass/toolbar.css` | `./dist/toolbar.css` |
| `@monok-ui/design-liquid-glass/breadcrumbs.css` | `./dist/breadcrumbs.css` |
| `@monok-ui/design-liquid-glass/tag-input.css` | `./dist/tag-input.css` |
| `@monok-ui/design-liquid-glass/fieldset.css` | `./dist/fieldset.css` |
| `@monok-ui/design-liquid-glass/reorder-list.css` | `./dist/reorder-list.css` |
| `@monok-ui/design-liquid-glass/read-more.css` | `./dist/read-more.css` |
| `@monok-ui/design-liquid-glass/password-strength.css` | `./dist/password-strength.css` |
| `@monok-ui/design-liquid-glass/callout.css` | `./dist/callout.css` |
| `@monok-ui/design-liquid-glass/time-field.css` | `./dist/time-field.css` |
| `@monok-ui/design-liquid-glass/search-field.css` | `./dist/search-field.css` |
| `@monok-ui/design-liquid-glass/color-swatch-picker.css` | `./dist/color-swatch-picker.css` |
| `@monok-ui/design-liquid-glass/navigation-rail.css` | `./dist/navigation-rail.css` |
| `@monok-ui/design-liquid-glass/range-slider.css` | `./dist/range-slider.css` |
| `@monok-ui/design-liquid-glass/angle-slider.css` | `./dist/angle-slider.css` |
| `@monok-ui/design-liquid-glass/grid-list.css` | `./dist/grid-list.css` |
| `@monok-ui/design-liquid-glass/stopwatch.css` | `./dist/stopwatch.css` |
| `@monok-ui/design-liquid-glass/shortcut-recorder.css` | `./dist/shortcut-recorder.css` |
| `@monok-ui/design-liquid-glass/split-button.css` | `./dist/split-button.css` |
| `@monok-ui/design-liquid-glass/countdown-button.css` | `./dist/countdown-button.css` |
| `@monok-ui/design-liquid-glass/disclosure-group.css` | `./dist/disclosure-group.css` |
| `@monok-ui/design-liquid-glass/inline-confirm.css` | `./dist/inline-confirm.css` |
| `@monok-ui/design-liquid-glass/marquee.css` | `./dist/marquee.css` |
| `@monok-ui/design-liquid-glass/color-area.css` | `./dist/color-area.css` |
| `@monok-ui/design-liquid-glass/segment-group.css` | `./dist/segment-group.css` |
| `@monok-ui/design-liquid-glass/json-tree.css` | `./dist/json-tree.css` |
| `@monok-ui/design-liquid-glass/copy-feedback.css` | `./dist/copy-feedback.css` |
| `@monok-ui/design-liquid-glass/steps-progress.css` | `./dist/steps-progress.css` |
| `@monok-ui/design-liquid-glass/scroll-spy.css` | `./dist/scroll-spy.css` |
| `@monok-ui/design-liquid-glass/action-bar.css` | `./dist/action-bar.css` |
| `@monok-ui/design-liquid-glass/sticky-header.css` | `./dist/sticky-header.css` |
| `@monok-ui/design-liquid-glass/stepper-nav.css` | `./dist/stepper-nav.css` |
| `@monok-ui/design-liquid-glass/file-size.css` | `./dist/file-size.css` |
| `@monok-ui/design-liquid-glass/shortcut-chord.css` | `./dist/shortcut-chord.css` |
| `@monok-ui/design-liquid-glass/masked-value.css` | `./dist/masked-value.css` |
| `@monok-ui/design-liquid-glass/queue-status.css` | `./dist/queue-status.css` |
| `@monok-ui/design-liquid-glass/slug-preview.css` | `./dist/slug-preview.css` |
| `@monok-ui/design-liquid-glass/page-slice.css` | `./dist/page-slice.css` |
| `@monok-ui/design-liquid-glass/csv-preview.css` | `./dist/csv-preview.css` |
| `@monok-ui/design-liquid-glass/quota-ratio.css` | `./dist/quota-ratio.css` |
| `@monok-ui/design-liquid-glass/duration-badge.css` | `./dist/duration-badge.css` |
| `@monok-ui/design-liquid-glass/version-badge.css` | `./dist/version-badge.css` |
| `@monok-ui/design-liquid-glass/json-path-pill.css` | `./dist/json-path-pill.css` |
| `@monok-ui/design-liquid-glass/external-link.css` | `./dist/external-link.css` |
| `@monok-ui/design-liquid-glass/encoded-token-pill.css` | `./dist/encoded-token-pill.css` |
| `@monok-ui/design-liquid-glass/csp-nonce-badge.css` | `./dist/csp-nonce-badge.css` |
| `@monok-ui/design-liquid-glass/input-group.css` | `./dist/input-group.css` |
| `@monok-ui/design-liquid-glass/spinner.css` | `./dist/spinner.css` |
| `@monok-ui/design-liquid-glass/button-group.css` | `./dist/button-group.css` |
| `@monok-ui/design-liquid-glass/http-cache-badge.css` | `./dist/http-cache-badge.css` |
| `@monok-ui/design-liquid-glass/etag-status-pill.css` | `./dist/etag-status-pill.css` |
| `@monok-ui/design-liquid-glass/mime-type-badge.css` | `./dist/mime-type-badge.css` |
| `@monok-ui/design-liquid-glass/accept-language-badge.css` | `./dist/accept-language-badge.css` |
| `@monok-ui/design-liquid-glass/origin-trust-badge.css` | `./dist/origin-trust-badge.css` |
| `@monok-ui/design-liquid-glass/csp-audit-badge.css` | `./dist/csp-audit-badge.css` |
| `@monok-ui/design-liquid-glass/range-header-badge.css` | `./dist/range-header-badge.css` |
| `@monok-ui/design-liquid-glass/link-rel-badge.css` | `./dist/link-rel-badge.css` |
| `@monok-ui/design-liquid-glass/encoding-badge.css` | `./dist/encoding-badge.css` |

`package.json` sets `"sideEffects": ["**/*.css"]` so bundlers preserve CSS imports.

## Usage

```html
<link rel="stylesheet" href="design-packs/liquid-glass/dist/index.css" />

<section data-mk-design="glass" data-mk-preset="frost" data-mk-mode="light">
  <div data-scope="card" data-part="root">
    <div data-scope="live-pill" data-part="root">
      <span data-part="dot"></span>
      <span>Live</span>
    </div>
    <button type="button" data-scope="button" data-part="root" data-variant="glass">
      Continue
    </button>
  </div>
</section>
```

Switch to `data-mk-preset="obsidian"` or `data-mk-mode="dark"` on any scoped container to theme that subtree independently.

## Build

```sh
pnpm --filter @monok-ui/design-liquid-glass run build
```

## License

MIT
