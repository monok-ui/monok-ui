# `@monok-ui/wc`

Tier-2 **non-destructive Light DOM Web Components** for Angular Hydration, Svelte 5, SolidJS, Astro, and Vanilla HTML.

## Non-Destructive Invariant

Every custom element in `@monok-ui/wc`:

- Never uses Shadow DOM (inherits host Design Pack CSS variables and `data-scope` / `data-part` styles directly).
- Never clears `innerHTML`, moves, wraps, or removes framework-owned child DOM nodes.
- Never reads `window`, `document`, or `HTMLElement` at module evaluation time (SSR-safe via `SafeHTMLElement`).
- Registers idempotently via `defineCustomElementOnce()`.

## Elements & Subpath Exports

| Element | Tag | Class Import | Auto-Register Import |
| :--- | :--- | :--- | :--- |
| Button | `<mk-wc-button>` | `@monok-ui/wc/button` | `@monok-ui/wc/button/register` |
| Switch | `<mk-wc-switch>` | `@monok-ui/wc/switch` | `@monok-ui/wc/switch/register` |
| Badge | `<mk-wc-badge>` | `@monok-ui/wc/badge` | `@monok-ui/wc/badge/register` |
| Checkbox | `<mk-wc-checkbox>` | `@monok-ui/wc/checkbox` | `@monok-ui/wc/checkbox/register` |
| Tabs | `<mk-wc-tabs>` | `@monok-ui/wc/tabs` | `@monok-ui/wc/tabs/register` |
| Accordion | `<mk-wc-accordion>` | `@monok-ui/wc/accordion` | `@monok-ui/wc/accordion/register` |
| Dialog | `<mk-wc-dialog>` | `@monok-ui/wc/dialog` | `@monok-ui/wc/dialog/register` |
| Slider | `<mk-wc-slider>` | `@monok-ui/wc/slider` | `@monok-ui/wc/slider/register` |
| Tooltip | `<mk-wc-tooltip>` | `@monok-ui/wc/tooltip` | `@monok-ui/wc/tooltip/register` |
| Rating | `<mk-wc-rating>` | `@monok-ui/wc/rating` | `@monok-ui/wc/rating/register` |
| Progress | `<mk-wc-progress>` | `@monok-ui/wc/progress` | `@monok-ui/wc/progress/register` |
| Countdown | `<mk-wc-countdown>` | `@monok-ui/wc/countdown` | `@monok-ui/wc/countdown/register` |
| Number Input | `<mk-wc-number-input>` | `@monok-ui/wc/number-input` | `@monok-ui/wc/number-input/register` |
| Alert Dialog | `<mk-wc-alert-dialog>` | `@monok-ui/wc/alert-dialog` | `@monok-ui/wc/alert-dialog/register` |

`package.json` keeps `"sideEffects": ["**/*register.js", "**/*.css"]` so bundlers never tree-shake `/register` entrypoints.

## Usage

### Auto-register (side-effect import)

```ts
import '@monok-ui/wc/button/register';
import '@monok-ui/wc/checkbox/register';
import '@monok-ui/wc/tabs/register';
import '@monok-ui/wc/accordion/register';
```

### Explicit registration

```ts
import { registerMonokTabs, registerMonokAccordion } from '@monok-ui/wc';

registerMonokTabs();
registerMonokAccordion();
```

### Example HTML

```html
<mk-wc-tabs default-value="overview" orientation="horizontal" activation-mode="automatic">
  <div data-part="list" role="tablist">
    <button data-part="trigger" data-value="overview">Overview</button>
    <button data-part="trigger" data-value="tokens">Tokens</button>
  </div>
  <div data-part="panel" data-value="overview">Overview content</div>
  <div data-part="panel" data-value="tokens">Token details</div>
</mk-wc-tabs>
```

Controlled mode activates whenever the host sets `checked` (switch/checkbox) or `value` (tabs/accordion). User interactions emit `mk-change` (`mk-press` on button) without mutating host-owned state until the host updates the attribute or property.

## License

MIT
