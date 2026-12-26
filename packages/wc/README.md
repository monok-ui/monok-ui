# `@monok-ui/wc`

Tier-2 **non-destructive Light DOM Web Components** (**90** elements) for Angular Hydration, Svelte 5, SolidJS, Astro, and Vanilla HTML.

## Non-Destructive Invariant

Every custom element in `@monok-ui/wc`:

- Never uses Shadow DOM (inherits host Design Pack CSS variables and `data-scope` / `data-part` styles directly).
- Never clears `innerHTML`, moves, wraps, or removes framework-owned child DOM nodes.
- Guards `attributeChangedCallback` with `if (!this.isConnected) return;` so disconnected pre-hydration mutations never stamp attributes early.
- Never reads `window`, `document`, or `HTMLElement` at module evaluation time (SSR-safe via `SafeHTMLElement`).
- Registers idempotently via `defineCustomElementOnce()`.

## Elements & Subpath Exports (90 Total)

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
| Copy Button | `<mk-wc-copy-button>` | `@monok-ui/wc/copy-button` | `@monok-ui/wc/copy-button/register` |
| Tag | `<mk-wc-tag>` | `@monok-ui/wc/tag` | `@monok-ui/wc/tag/register` |
| Notice Bar | `<mk-wc-notice-bar>` | `@monok-ui/wc/notice-bar` | `@monok-ui/wc/notice-bar/register` |
| Avatar Group | `<mk-wc-avatar-group>` | `@monok-ui/wc/avatar-group` | `@monok-ui/wc/avatar-group/register` |
| Carousel | `<mk-wc-carousel>` | `@monok-ui/wc/carousel` | `@monok-ui/wc/carousel/register` |
| Timeline | `<mk-wc-timeline>` | `@monok-ui/wc/timeline` | `@monok-ui/wc/timeline/register` |
| Code Block | `<mk-wc-code-block>` | `@monok-ui/wc/code-block` | `@monok-ui/wc/code-block/register` |
| Password Input | `<mk-wc-password-input>` | `@monok-ui/wc/password-input` | `@monok-ui/wc/password-input/register` |
| Editable | `<mk-wc-editable>` | `@monok-ui/wc/editable` | `@monok-ui/wc/editable/register` |
| Empty State | `<mk-wc-empty-state>` | `@monok-ui/wc/empty-state` | `@monok-ui/wc/empty-state/register` |
| Live Region | `<mk-wc-live-region>` | `@monok-ui/wc/live-region` | `@monok-ui/wc/live-region/register` |
| Scroll Area | `<mk-wc-scroll-area>` | `@monok-ui/wc/scroll-area` | `@monok-ui/wc/scroll-area/register` |
| Error Summary | `<mk-wc-error-summary>` | `@monok-ui/wc/error-summary` | `@monok-ui/wc/error-summary/register` |
| Kbd Shortcut | `<mk-wc-kbd-shortcut>` | `@monok-ui/wc/kbd-shortcut` | `@monok-ui/wc/kbd-shortcut/register` |
| Wizard | `<mk-wc-wizard>` | `@monok-ui/wc/wizard` | `@monok-ui/wc/wizard/register` |
| Metric Tile | `<mk-wc-metric-tile>` | `@monok-ui/wc/metric-tile` | `@monok-ui/wc/metric-tile/register` |
| Steps Bar | `<mk-wc-steps-bar>` | `@monok-ui/wc/steps-bar` | `@monok-ui/wc/steps-bar/register` |
| History Controls | `<mk-wc-history-controls>` | `@monok-ui/wc/history-controls` | `@monok-ui/wc/history-controls/register` |
| Meter | `<mk-wc-meter>` | `@monok-ui/wc/meter` | `@monok-ui/wc/meter/register` |
| Toolbar | `<mk-wc-toolbar>` | `@monok-ui/wc/toolbar` | `@monok-ui/wc/toolbar/register` |
| Breadcrumbs | `<mk-wc-breadcrumbs>` | `@monok-ui/wc/breadcrumbs` | `@monok-ui/wc/breadcrumbs/register` |
| Tag Input | `<mk-wc-tag-input>` | `@monok-ui/wc/tag-input` | `@monok-ui/wc/tag-input/register` |
| Fieldset | `<mk-wc-fieldset>` | `@monok-ui/wc/fieldset` | `@monok-ui/wc/fieldset/register` |
| Reorder List | `<mk-wc-reorder-list>` | `@monok-ui/wc/reorder-list` | `@monok-ui/wc/reorder-list/register` |
| Read More | `<mk-wc-read-more>` | `@monok-ui/wc/read-more` | `@monok-ui/wc/read-more/register` |
| Password Strength | `<mk-wc-password-strength>` | `@monok-ui/wc/password-strength` | `@monok-ui/wc/password-strength/register` |
| Callout | `<mk-wc-callout>` | `@monok-ui/wc/callout` | `@monok-ui/wc/callout/register` |
| Time Field | `<mk-wc-time-field>` | `@monok-ui/wc/time-field` | `@monok-ui/wc/time-field/register` |
| Search Field | `<mk-wc-search-field>` | `@monok-ui/wc/search-field` | `@monok-ui/wc/search-field/register` |
| Color Swatch Picker | `<mk-wc-color-swatch-picker>` | `@monok-ui/wc/color-swatch-picker` | `@monok-ui/wc/color-swatch-picker/register` |
| Navigation Rail | `<mk-wc-navigation-rail>` | `@monok-ui/wc/navigation-rail` | `@monok-ui/wc/navigation-rail/register` |
| Range Slider | `<mk-wc-range-slider>` | `@monok-ui/wc/range-slider` | `@monok-ui/wc/range-slider/register` |
| Angle Slider | `<mk-wc-angle-slider>` | `@monok-ui/wc/angle-slider` | `@monok-ui/wc/angle-slider/register` |
| Grid List | `<mk-wc-grid-list>` | `@monok-ui/wc/grid-list` | `@monok-ui/wc/grid-list/register` |
| Stopwatch | `<mk-wc-stopwatch>` | `@monok-ui/wc/stopwatch` | `@monok-ui/wc/stopwatch/register` |
| Shortcut Recorder | `<mk-wc-shortcut-recorder>` | `@monok-ui/wc/shortcut-recorder` | `@monok-ui/wc/shortcut-recorder/register` |
| Split Button | `<mk-wc-split-button>` | `@monok-ui/wc/split-button` | `@monok-ui/wc/split-button/register` |
| Countdown Button | `<mk-wc-countdown-button>` | `@monok-ui/wc/countdown-button` | `@monok-ui/wc/countdown-button/register` |
| Disclosure Group | `<mk-wc-disclosure-group>` | `@monok-ui/wc/disclosure-group` | `@monok-ui/wc/disclosure-group/register` |
| Inline Confirm | `<mk-wc-inline-confirm>` | `@monok-ui/wc/inline-confirm` | `@monok-ui/wc/inline-confirm/register` |
| Marquee | `<mk-wc-marquee>` | `@monok-ui/wc/marquee` | `@monok-ui/wc/marquee/register` |
| Color Area | `<mk-wc-color-area>` | `@monok-ui/wc/color-area` | `@monok-ui/wc/color-area/register` |
| Segment Group | `<mk-wc-segment-group>` | `@monok-ui/wc/segment-group` | `@monok-ui/wc/segment-group/register` |
| JSON Tree | `<mk-wc-json-tree>` | `@monok-ui/wc/json-tree` | `@monok-ui/wc/json-tree/register` |
| Copy Feedback | `<mk-wc-copy-feedback>` | `@monok-ui/wc/copy-feedback` | `@monok-ui/wc/copy-feedback/register` |
| Steps Progress | `<mk-wc-steps-progress>` | `@monok-ui/wc/steps-progress` | `@monok-ui/wc/steps-progress/register` |
| Scroll Spy | `<mk-wc-scroll-spy>` | `@monok-ui/wc/scroll-spy` | `@monok-ui/wc/scroll-spy/register` |
| Action Bar | `<mk-wc-action-bar>` | `@monok-ui/wc/action-bar` | `@monok-ui/wc/action-bar/register` |
| Sticky Header | `<mk-wc-sticky-header>` | `@monok-ui/wc/sticky-header` | `@monok-ui/wc/sticky-header/register` |
| Stepper Nav | `<mk-wc-stepper-nav>` | `@monok-ui/wc/stepper-nav` | `@monok-ui/wc/stepper-nav/register` |
| File Size | `<mk-wc-file-size>` | `@monok-ui/wc/file-size` | `@monok-ui/wc/file-size/register` |
| Shortcut Chord | `<mk-wc-shortcut-chord>` | `@monok-ui/wc/shortcut-chord` | `@monok-ui/wc/shortcut-chord/register` |
| Masked Value | `<mk-wc-masked-value>` | `@monok-ui/wc/masked-value` | `@monok-ui/wc/masked-value/register` |
| Queue Status | `<mk-wc-queue-status>` | `@monok-ui/wc/queue-status` | `@monok-ui/wc/queue-status/register` |
| Slug Preview | `<mk-wc-slug-preview>` | `@monok-ui/wc/slug-preview` | `@monok-ui/wc/slug-preview/register` |
| Page Slice | `<mk-wc-page-slice>` | `@monok-ui/wc/page-slice` | `@monok-ui/wc/page-slice/register` |
| CSV Preview | `<mk-wc-csv-preview>` | `@monok-ui/wc/csv-preview` | `@monok-ui/wc/csv-preview/register` |
| Quota Ratio | `<mk-wc-quota-ratio>` | `@monok-ui/wc/quota-ratio` | `@monok-ui/wc/quota-ratio/register` |
| Duration Badge | `<mk-wc-duration-badge>` | `@monok-ui/wc/duration-badge` | `@monok-ui/wc/duration-badge/register` |
| Version Badge | `<mk-wc-version-badge>` | `@monok-ui/wc/version-badge` | `@monok-ui/wc/version-badge/register` |
| JSON Path Pill | `<mk-wc-json-path-pill>` | `@monok-ui/wc/json-path-pill` | `@monok-ui/wc/json-path-pill/register` |
| External Link | `<mk-wc-external-link>` | `@monok-ui/wc/external-link` | `@monok-ui/wc/external-link/register` |
| Encoded Token Pill | `<mk-wc-encoded-token-pill>` | `@monok-ui/wc/encoded-token-pill` | `@monok-ui/wc/encoded-token-pill/register` |
| CSP Nonce Badge | `<mk-wc-csp-nonce-badge>` | `@monok-ui/wc/csp-nonce-badge` | `@monok-ui/wc/csp-nonce-badge/register` |
| Input Group | `<mk-wc-input-group>` | `@monok-ui/wc/input-group` | `@monok-ui/wc/input-group/register` |
| Spinner | `<mk-wc-spinner>` | `@monok-ui/wc/spinner` | `@monok-ui/wc/spinner/register` |
| Button Group | `<mk-wc-button-group>` | `@monok-ui/wc/button-group` | `@monok-ui/wc/button-group/register` |
| HTTP Cache Badge | `<mk-wc-http-cache-badge>` | `@monok-ui/wc/http-cache-badge` | `@monok-ui/wc/http-cache-badge/register` |
| ETag Status Pill | `<mk-wc-etag-status-pill>` | `@monok-ui/wc/etag-status-pill` | `@monok-ui/wc/etag-status-pill/register` |
| MIME Type Badge | `<mk-wc-mime-type-badge>` | `@monok-ui/wc/mime-type-badge` | `@monok-ui/wc/mime-type-badge/register` |
| Accept Language Badge | `<mk-wc-accept-language-badge>` | `@monok-ui/wc/accept-language-badge` | `@monok-ui/wc/accept-language-badge/register` |
| Origin Trust Badge | `<mk-wc-origin-trust-badge>` | `@monok-ui/wc/origin-trust-badge` | `@monok-ui/wc/origin-trust-badge/register` |
| CSP Audit Badge | `<mk-wc-csp-audit-badge>` | `@monok-ui/wc/csp-audit-badge` | `@monok-ui/wc/csp-audit-badge/register` |
| Range Header Badge | `<mk-wc-range-header-badge>` | `@monok-ui/wc/range-header-badge` | `@monok-ui/wc/range-header-badge/register` |
| Link Rel Badge | `<mk-wc-link-rel-badge>` | `@monok-ui/wc/link-rel-badge` | `@monok-ui/wc/link-rel-badge/register` |
| Encoding Badge | `<mk-wc-encoding-badge>` | `@monok-ui/wc/encoding-badge` | `@monok-ui/wc/encoding-badge/register` |

`package.json` keeps `"sideEffects": ["**/*register.js", "**/*.css"]` so bundlers never tree-shake `/register` entrypoints.

## Usage

### Auto-register (side-effect import)

```ts
import '@monok-ui/wc/error-summary/register';
import '@monok-ui/wc/kbd-shortcut/register';
import '@monok-ui/wc/wizard/register';
import '@monok-ui/wc/metric-tile/register';
import '@monok-ui/wc/steps-bar/register';
import '@monok-ui/wc/history-controls/register';
import '@monok-ui/wc/meter/register';
import '@monok-ui/wc/toolbar/register';
import '@monok-ui/wc/breadcrumbs/register';
import '@monok-ui/wc/tag-input/register';
import '@monok-ui/wc/fieldset/register';
import '@monok-ui/wc/reorder-list/register';
import '@monok-ui/wc/read-more/register';
import '@monok-ui/wc/password-strength/register';
import '@monok-ui/wc/callout/register';
import '@monok-ui/wc/time-field/register';
import '@monok-ui/wc/search-field/register';
import '@monok-ui/wc/color-swatch-picker/register';
import '@monok-ui/wc/navigation-rail/register';
import '@monok-ui/wc/range-slider/register';
import '@monok-ui/wc/angle-slider/register';
import '@monok-ui/wc/grid-list/register';
import '@monok-ui/wc/stopwatch/register';
import '@monok-ui/wc/shortcut-recorder/register';
import '@monok-ui/wc/split-button/register';
import '@monok-ui/wc/countdown-button/register';
import '@monok-ui/wc/disclosure-group/register';
import '@monok-ui/wc/inline-confirm/register';
import '@monok-ui/wc/marquee/register';
import '@monok-ui/wc/color-area/register';
import '@monok-ui/wc/segment-group/register';
import '@monok-ui/wc/json-tree/register';
import '@monok-ui/wc/copy-feedback/register';
import '@monok-ui/wc/steps-progress/register';
import '@monok-ui/wc/scroll-spy/register';
import '@monok-ui/wc/action-bar/register';
import '@monok-ui/wc/sticky-header/register';
import '@monok-ui/wc/stepper-nav/register';
import '@monok-ui/wc/file-size/register';
import '@monok-ui/wc/shortcut-chord/register';
import '@monok-ui/wc/masked-value/register';
import '@monok-ui/wc/queue-status/register';
import '@monok-ui/wc/slug-preview/register';
import '@monok-ui/wc/page-slice/register';
import '@monok-ui/wc/csv-preview/register';
import '@monok-ui/wc/quota-ratio/register';
import '@monok-ui/wc/duration-badge/register';
import '@monok-ui/wc/version-badge/register';
import '@monok-ui/wc/json-path-pill/register';
import '@monok-ui/wc/external-link/register';
import '@monok-ui/wc/encoded-token-pill/register';
import '@monok-ui/wc/csp-nonce-badge/register';
import '@monok-ui/wc/input-group/register';
import '@monok-ui/wc/spinner/register';
import '@monok-ui/wc/button-group/register';
import '@monok-ui/wc/http-cache-badge/register';
import '@monok-ui/wc/etag-status-pill/register';
import '@monok-ui/wc/mime-type-badge/register';
import '@monok-ui/wc/accept-language-badge/register';
import '@monok-ui/wc/origin-trust-badge/register';
import '@monok-ui/wc/csp-audit-badge/register';
import '@monok-ui/wc/range-header-badge/register';
import '@monok-ui/wc/link-rel-badge/register';
import '@monok-ui/wc/encoding-badge/register';
```

### Explicit registration

```ts
import {
  registerMonokErrorSummary,
  registerMonokKbdShortcut,
  registerMonokWizard,
  registerMonokMetricTile,
  registerMonokStepsBar,
  registerMonokHistoryControls,
  registerMonokMeter,
  registerMonokToolbar,
  registerMonokBreadcrumbs,
  registerMonokTagInput,
  registerMonokFieldset,
  registerMonokReorderList,
  registerMonokReadMore,
  registerMonokPasswordStrength,
  registerMonokCallout,
  registerMonokTimeField,
  registerMonokSearchField,
  registerMonokColorSwatchPicker,
  registerMonokNavigationRail,
  registerMonokRangeSlider,
  registerMonokAngleSlider,
  registerMonokGridList,
  registerMonokStopwatch,
  registerMonokShortcutRecorder,
  registerMonokSplitButton,
  registerMonokCountdownButton,
  registerMonokDisclosureGroup,
  registerMonokInlineConfirm,
  registerMonokMarquee,
  registerMonokColorArea,
  registerMonokSegmentGroup,
  registerMonokJsonTree,
  registerMonokCopyFeedback,
  registerMonokStepsProgress,
  registerMonokScrollSpy,
  registerMonokActionBar,
  registerMonokStickyHeader,
  registerMonokStepperNav,
  registerMonokFileSize,
  registerMonokShortcutChord,
  registerMonokMaskedValue,
  registerMonokQueueStatus,
  registerMonokSlugPreview,
  registerMonokPageSlice,
  registerMonokCsvPreview,
  registerMonokQuotaRatio,
  registerMonokDurationBadge,
  registerMonokVersionBadge,
  registerMonokJsonPathPill,
  registerMonokExternalLink,
  registerMonokEncodedTokenPill,
  registerMonokCspNonceBadge,
  registerMonokInputGroup,
  registerMonokSpinner,
  registerMonokButtonGroup,
  registerMonokHttpCacheBadge,
  registerMonokETagStatusPill,
  registerMonokMimeTypeBadge,
  registerMonokAcceptLanguageBadge,
  registerMonokOriginTrustBadge,
  registerMonokCspAuditBadge,
  registerMonokRangeHeaderBadge,
  registerMonokLinkRelBadge,
  registerMonokEncodingBadge,
} from '@monok-ui/wc';

registerMonokErrorSummary();
registerMonokKbdShortcut();
registerMonokWizard();
registerMonokMetricTile();
registerMonokStepsBar();
registerMonokHistoryControls();
registerMonokMeter();
registerMonokToolbar();
registerMonokBreadcrumbs();
registerMonokTagInput();
registerMonokFieldset();
registerMonokReorderList();
registerMonokReadMore();
registerMonokPasswordStrength();
registerMonokCallout();
registerMonokTimeField();
registerMonokSearchField();
registerMonokColorSwatchPicker();
registerMonokNavigationRail();
registerMonokRangeSlider();
registerMonokAngleSlider();
registerMonokGridList();
registerMonokStopwatch();
registerMonokShortcutRecorder();
registerMonokSplitButton();
registerMonokCountdownButton();
registerMonokDisclosureGroup();
registerMonokInlineConfirm();
registerMonokMarquee();
registerMonokColorArea();
registerMonokSegmentGroup();
registerMonokJsonTree();
registerMonokCopyFeedback();
registerMonokStepsProgress();
registerMonokScrollSpy();
registerMonokActionBar();
registerMonokStickyHeader();
registerMonokStepperNav();
registerMonokFileSize();
registerMonokShortcutChord();
registerMonokMaskedValue();
registerMonokQueueStatus();
registerMonokSlugPreview();
registerMonokPageSlice();
registerMonokCsvPreview();
registerMonokQuotaRatio();
registerMonokDurationBadge();
registerMonokVersionBadge();
registerMonokJsonPathPill();
registerMonokExternalLink();
registerMonokEncodedTokenPill();
registerMonokCspNonceBadge();
registerMonokInputGroup();
registerMonokSpinner();
registerMonokButtonGroup();
registerMonokHttpCacheBadge();
registerMonokETagStatusPill();
registerMonokMimeTypeBadge();
registerMonokAcceptLanguageBadge();
registerMonokOriginTrustBadge();
registerMonokCspAuditBadge();
registerMonokRangeHeaderBadge();
registerMonokLinkRelBadge();
registerMonokEncodingBadge();
```

### Intentional `strip-referrer` Default Difference (`<mk-wc-external-link>` vs `@monok-ui/core`)

`packages/core/src/machines/external-link-rel.ts` (`resolveExternalLinkRel`) adds `noopener` for `target="_blank"` and only adds `noreferrer` when `stripReferrer: true` is **explicitly opted in** (so trusted partner/internal analytics are preserved by default).

By contrast, `<mk-wc-external-link>` (`resolveMonokExternalLinkRel` in `packages/wc/src/external-link.ts`) is a drop-in HTML enhancer for untrusted/general links and **defaults `noreferrer` ON** whenever `target="_blank"`. Pass `strip-referrer="false"` (or `stripReferrer: false` to `resolveMonokExternalLinkRel`) to keep `rel="noopener"` without stripping the `Referer` header.

`isBlockedMonokHref()` strips ASCII C0/space/DEL controls (`[\u0000-\u0020\u007f]+`) and matches `/^(?:javascript|data|vbscript):/i`, blocking uppercase variants (`JAVASCRIPT:`) and whitespace/CRLF-obfuscated schemes (`  java\tscript:`).

### Example HTML

```html
<mk-wc-steps-bar current="1">
  <div data-part="step">Account</div>
  <div data-part="step">Billing</div>
  <div data-part="step">Review</div>
</mk-wc-steps-bar>

<mk-wc-history-controls can-undo>
  <button type="button" data-part="undo">Undo</button>
  <button type="button" data-part="redo">Redo</button>
</mk-wc-history-controls>
```

Controlled mode activates whenever the host sets `checked` (switch/checkbox) or `value` (tabs/accordion/editable). User interactions emit intent events (`mk-change`, `mk-press`, `commit`, `cancel`, `announce`, `stepchange`, `undo`, `redo`, etc.) without overwriting host-owned attributes until the host commits the update.

See standalone browser demos in [`examples/interop/vanilla-html-example.html`](../../examples/interop/vanilla-html-example.html), [`examples/interop/wizard-and-errors-demo.html`](../../examples/interop/wizard-and-errors-demo.html), [`examples/interop/toolbar-meter-demo.html`](../../examples/interop/toolbar-meter-demo.html), [`examples/interop/breadcrumbs-tags-demo.html`](../../examples/interop/breadcrumbs-tags-demo.html), [`examples/interop/reorder-and-fieldset-demo.html`](../../examples/interop/reorder-and-fieldset-demo.html), [`examples/interop/readmore-password-demo.html`](../../examples/interop/readmore-password-demo.html), [`examples/interop/callout-timefield-demo.html`](../../examples/interop/callout-timefield-demo.html), [`examples/interop/search-swatch-demo.html`](../../examples/interop/search-swatch-demo.html), [`examples/interop/rail-rangeslider-demo.html`](../../examples/interop/rail-rangeslider-demo.html), [`examples/interop/angleslider-gridlist-demo.html`](../../examples/interop/angleslider-gridlist-demo.html), [`examples/interop/stopwatch-shortcut-demo.html`](../../examples/interop/stopwatch-shortcut-demo.html), [`examples/interop/splitbutton-cooldown-demo.html`](../../examples/interop/splitbutton-cooldown-demo.html), [`examples/interop/disclosure-inlineconfirm-demo.html`](../../examples/interop/disclosure-inlineconfirm-demo.html), [`examples/interop/marquee-colorarea-demo.html`](../../examples/interop/marquee-colorarea-demo.html), [`examples/interop/segment-jsontree-demo.html`](../../examples/interop/segment-jsontree-demo.html), [`examples/interop/copy-steps-demo.html`](../../examples/interop/copy-steps-demo.html), [`examples/interop/scrollspy-actionbar-demo.html`](../../examples/interop/scrollspy-actionbar-demo.html), [`examples/interop/sticky-stepper-demo.html`](../../examples/interop/sticky-stepper-demo.html), [`examples/interop/filesize-chord-demo.html`](../../examples/interop/filesize-chord-demo.html), [`examples/interop/masked-queue-demo.html`](../../examples/interop/masked-queue-demo.html), [`examples/interop/slug-pager-demo.html`](../../examples/interop/slug-pager-demo.html), [`examples/interop/csv-ratio-demo.html`](../../examples/interop/csv-ratio-demo.html), [`examples/interop/duration-semver-demo.html`](../../examples/interop/duration-semver-demo.html), [`examples/interop/json-pointer-link-demo.html`](../../examples/interop/json-pointer-link-demo.html), [`examples/interop/encoded-token-nonce-demo.html`](../../examples/interop/encoded-token-nonce-demo.html), [`examples/interop/input-group-spinner-demo.html`](../../examples/interop/input-group-spinner-demo.html), [`examples/interop/button-group-http-cache-demo.html`](../../examples/interop/button-group-http-cache-demo.html), and [`examples/interop/etag-mime-demo.html`](../../examples/interop/etag-mime-demo.html), [`examples/interop/accept-lang-origin-demo.html`](../../examples/interop/accept-lang-origin-demo.html), [`examples/interop/csp-range-demo.html`](../../examples/interop/csp-range-demo.html), and [`examples/interop/link-encoding-demo.html`](../../examples/interop/link-encoding-demo.html).

## Testing

```powershell
pnpm --filter @monok-ui/wc run build
pnpm --filter @monok-ui/wc run test
```

## License

MIT
