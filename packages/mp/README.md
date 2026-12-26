# `@monok-ui/mp`

Official **uni-app & Mini-Program** platform connector for Monok UI: single page-level `OverlayHost`, WXSS-safe class helpers, **67** pure zero-DOM ES2022 headless state/utility modules (including `highlight-match`, `hsts-header`, `link-header`, `content-encoding`, `csp-policy`, `range-header`, `accept-language`, `safe-origin`, `etag`, `mime-type`, `button-group`, `http-header`, `input-group`, `spinner`, `base64-url`, `csp-nonce`, `duration-format`, `semver-2`, `csv-safe`, `ratio-clamp`, `slug-utils`, `chunk-pager`, `privacy-mask`, `step-queue`, `byte-format`, `text-truncate`, `sticky-header`, `batch-select`, `scroll-spy`, `action-bar`, `copy-feedback`, `steps-progress`, `segment-group`, `json-tree`, `marquee`, `color-area`, `disclosure-group`, `inline-confirm`, `split-button`, `countdown-button`, `stopwatch`, `shortcut-recorder`, `angle-slider`, `grid-list`, `navigation-rail`, `range-slider`, `search-field`, `color-swatch`, `callout`, `time-field`, `password-strength`, `relative-time`, `tag-input`, `pagination`, `wizard`, `selection`, `number-format`, and `date-range`), and **168** `easycom`-ready Vue 3 SFC templates.

## Subpath Exports (Pure Zero-DOM ES2022)

- `@monok-ui/mp` — barrel re-exporting all runtime helpers and models below
- `@monok-ui/mp/overlay-host` — `createMpOverlayHost()` LIFO `<page-container>` overlay stack controller
- `@monok-ui/mp/helpers` — `buildMpDesignClasses()`, `getMpButtonProps()`, `getMpSwitchProps()`, `getMpTargetCapabilities()`
- `@monok-ui/mp/index-bar` — `createIndexBarModel()` alphabetical/section jump controller
- `@monok-ui/mp/countdown` — `createCountdownModel()`, `formatCountdownTime()`
- `@monok-ui/mp/swipe-cell` — `createSwipeCellModel()` closed/left/right swipe state controller
- `@monok-ui/mp/carousel` — `createCarouselModel()`, `getCarouselIndicators()`
- `@monok-ui/mp/picker` — `createPickerModel()` independent & cascading column picker controller
- `@monok-ui/mp/form-validation` — `validateField()`, `validateForm()` zero-DOM field/form validator
- `@monok-ui/mp/date-range` — `createDateRangeModel()`, `createDateRangePresets()`, `isValidIsoDate()`, `compareIsoDates()`, `addDaysToIsoDate()`, `clampIsoDate()`, `calculateDayCount()`
- `@monok-ui/mp/number-format` — `formatCurrency()`, `formatCompactNumber()`, `clampStepValue()` with safe pure-JS fallback when `Intl` is unavailable
- `@monok-ui/mp/selection` — `createMpSelectionModel()` (`single` / `multiple`, `toggle`, `toggleAll`, `selectAll`, `clear`, `allSelected`, `indeterminate`, disabled key exclusion)
- `@monok-ui/mp/wizard` — `createMpWizardModel()` (step validation gate, disabled step skip, linear jump guard, `progressPercent`, `reset`)
- `@monok-ui/mp/pagination` — `createMpPaginationModel()` (`total`, `pageSize`, `page`, `pageCount`, `offset`, `hasPrev`, `hasNext`, `rangeLabel`, `next()`, `prev()`, `goTo(p)`, `setTotal(t)`, `setPageSize(size)`)
- `@monok-ui/mp/tag-input` — `createMpTagInputModel()` (`tags`, `add(raw)`, `addMany(text)`, `remove(tag)`, `removeLast()`, `clear()`, case-insensitive dedupe, `maxTags`, `subscribe()`)
- `@monok-ui/mp/relative-time` — `formatMpRelativeTime()` runtime-safe relative timestamp formatter without requiring `Intl.RelativeTimeFormat` (`en-US`, `zh-CN`, `ar`)
- `@monok-ui/mp/password-strength` — `evaluateMpPasswordStrength()` zero-DOM password strength evaluator (`0..4` score, common-password cap, `percent`, `label`, `checks`, `meterInput` projection)
- `@monok-ui/mp/callout` — `getMpCalloutSemantics()` zero-DOM ARIA `role` (`status` / `alert`) and `ariaLive` (`polite` / `assertive`) mapper for Callout tones
- `@monok-ui/mp/time-field` — `createMpTimeFieldModel()` zero-DOM segmented time controller (wrap-around, RTL arrow mirroring, two-digit entry, malformed-string ignore, `includeSeconds` clamping of hidden `second` to `hour`)
- `@monok-ui/mp/search-field` — `createMpSearchFieldModel()` zero-DOM search controller (`Escape` clear, IME-safe `Enter` submit, deduplicated case-insensitive recent queries)
- `@monok-ui/mp/color-swatch` — `createMpColorSwatchModel()`, `normalizeMpHexColor()`, `getMpRelativeLuminance()`, `getMpContrastRatioHex()`, `pickMpReadableCheckColor()` zero-DOM swatch grid controller (WCAG 2.1 `0.04045` checkmark contrast, RTL arrows, disabled skipping)
- `@monok-ui/mp/navigation-rail` — `createMpNavigationRailModel()`, `resolveMpNavigationRailMode()` zero-DOM adaptive `compact`/`medium`/`expanded` navigation rail controller with user expand override and roving keyboard focus
- `@monok-ui/mp/range-slider` — `createMpRangeSliderModel()` zero-DOM dual-thumb range slider controller (`minDistance`, non-crossing clamp, RTL arrows, `PageUp`/`PageDown`, `Home`/`End`, finite guards)
- `@monok-ui/mp/angle-slider` — `createMpAngleSliderModel()`, `pointerMpAngleFromCenter()` zero-DOM circular angle dial controller (12-o'clock clockwise pointer math, wrap/clamp, `Shift` 10×step, `PageUp`/`PageDown`, `Home`/`End`, finite guards)
- `@monok-ui/mp/grid-list` — `createMpGridListModel()` zero-DOM selectable grid list controller (`none`/`single`/`multiple`, disabled skipping, `Shift+Arrow` range selection, `Ctrl/Cmd+A`, wrap-around typeahead, inner-focus tracking, stale ID pruning)
- `@monok-ui/mp/stopwatch` — `createMpStopwatchModel()`, `formatMpStopwatchMs()` zero-DOM deterministic stopwatch controller (`MM:SS.cc` formatting, `start`/`pause`/`toggle`/`step`/`lap`/`reset`, lap deltas, `maxLaps`)
- `@monok-ui/mp/shortcut-recorder` — `createMpShortcutRecorderModel()`, `normalizeMpShortcutBinding()`, `formatMpShortcutBinding()` zero-DOM shortcut recorder (IME-safe, bare modifier ignore, `Escape` cancel, `Backspace`/`Delete` clear, platform-aware `Mod` conflict detection)
- `@monok-ui/mp/split-button` — `createMpSplitButtonModel()` zero-DOM split-button controller (open/close/toggle, primary action, disabled guard, IME-safe `ArrowDown`/`Escape`)
- `@monok-ui/mp/countdown-button` — `createMpCountdownButtonModel()` zero-DOM deterministic cooldown button controller (default `60s`, `trigger`/`tick`/`reset`, disabled during cooldown, `displayLabel`)
- `@monok-ui/mp/disclosure-group` — `createMpDisclosureGroupModel()` zero-DOM single/multiple disclosure group controller (`toggle`/`expand`/`collapse`/`expandAll`/`collapseAll`, disabled guards, stale ID pruning)
- `@monok-ui/mp/inline-confirm` — `createMpInlineConfirmModel()` zero-DOM two-step inline confirmation controller (injectable `now()`, `armingGuardMs`, `autoResetMs`, `press`/`cancel`/`tick`/`reset`)
- `@monok-ui/mp/marquee` — `createMpMarqueeModel()` zero-DOM continuous marquee controller (play/pause/toggle, hover-pause, reverse, `reducedMotion`, clamped `speedPxPerSec` & `repeatCount`)
- `@monok-ui/mp/color-area` — `createMpColorAreaModel()` zero-DOM 2D color area controller (`[0, 1]` finite clamping, RTL horizontal arrows, fine/coarse stepping, `Home`/`End`, dragging state)
- `@monok-ui/mp/segment-group` — `createMpSegmentGroupModel()` zero-DOM radiogroup segment controller (horizontal/vertical orientation, RTL-mirrored horizontal arrows, `Home`/`End`, disabled skipping, `setItems` pruning)
- `@monok-ui/mp/json-tree` — `createMpJsonTreeModel()` zero-DOM cycle-safe JSON tree viewer controller (`WeakSet` cycle detection, `maxDepth` cap, memoized flat `visibleNodes`, `toggle`/`expandAll`/`collapseAll`)
- `@monok-ui/mp/copy-feedback` — `createMpCopyFeedbackModel()` zero-DOM copy feedback lifecycle controller (`idle -> copied | error`, injectable `now()`, clamped `timeoutMs`, `markCopied`/`markError`/`tick`/`reset`)
- `@monok-ui/mp/steps-progress` — `createMpStepsProgressModel()` zero-DOM linear/non-linear steps progress controller (`next`/`prev`/`goTo`/`complete`/`reset`, `percent`, per-step `states`)
- `@monok-ui/mp/scroll-spy` — `computeMpScrollSpyActive()`, `createMpScrollSpyModel()` zero-DOM scroll-spy section resolver (bottom-snap activation for short trailing sections, `offsetPx`, finite clamping)
- `@monok-ui/mp/action-bar` — `createMpActionBarModel()` zero-DOM bulk-selection toolbar controller (auto-close at `0`, busy-action lock, finite clamping)
- `@monok-ui/mp/sticky-header` — `resolveMpStickyElevation()`, `createMpStickyHeaderModel()` zero-DOM asymmetric scroll hysteresis controller (`enterPx` default `16`, `exitPx` default `8`)
- `@monok-ui/mp/batch-select` — `createMpBatchSelectModel()` zero-DOM batch selection controller (toggle, Shift-range, select-all, clear, disabled skip, memoized frozen `selectedIds` array)
- `@monok-ui/mp/byte-format` — `formatMpBytes()`, `computeMpQuotaPercent()` zero-DOM IEC/SI byte formatter with boundary rounding & clamped quota percentages
- `@monok-ui/mp/text-truncate` — `truncateMpEnd()`, `truncateMpMiddle()` zero-DOM Unicode code-point-safe end and middle string truncators
- `@monok-ui/mp/privacy-mask` — `maskMpLast4()`, `maskMpEmail()`, `maskMpSecret()` zero-DOM PII & secret masking helpers matching `MonokPrivacyMaskService`
- `@monok-ui/mp/step-queue` — `createMpStepQueueModel()` zero-DOM FIFO workflow step-queue controller (`completeActive`, `skipActive`, `failActive`, `reset`) with memoized frozen `items`
- `@monok-ui/mp/slug-utils` — `slugifyMp()`, `sanitizeMpFilename()` zero-DOM URL slug & cross-OS filename sanitizer (incl. Windows reserved names) matching `MonokSlugService`
- `@monok-ui/mp/chunk-pager` — `computeMpPageSlice()` zero-DOM deterministic page-slice calculator matching `@monok-ui/core`
- `@monok-ui/mp/csv-safe` — `escapeMpCsvCell()`, `serializeMpCsvRow()` zero-DOM RFC 4180 CSV serializer with OWASP formula-injection neutralization matching `MonokCsvEscapeService`
- `@monok-ui/mp/ratio-clamp` — `clampMpRatio()`, `computeMpMeterStatus()` zero-DOM finite-safe ratio clamping & WHATWG `<meter>` status classifier matching `@monok-ui/core`
- `@monok-ui/mp/duration-format` — `formatMpDurationMs()` zero-DOM humanized millisecond duration formatter matching `@monok-ui/core`
- `@monok-ui/mp/semver-2` — `parseMpSemver2()`, `compareMpSemver2()` zero-DOM SemVer 2.0.0 parser & precedence comparator matching `MonokSemverService`
- `@monok-ui/mp/base64-url` — `encodeMpBase64UrlUtf8()`, `decodeMpBase64UrlUtf8()` zero-DOM RFC 4648 Section 5 Base64URL UTF-8 codec matching `@monok-ui/core`
- `@monok-ui/mp/csp-nonce` — `validateMpCspNonce()` zero-DOM W3C CSP Level 3 nonce validator (min 128-bit entropy) matching `@monok-ui/core`
- `@monok-ui/mp/input-group` — `createMpInputGroupModel()` zero-DOM focus/controlled-value/clear-eligibility controller matching `@monok-ui/core`
- `@monok-ui/mp/spinner` — `createMpSpinnerModel()` zero-DOM delayed spinner phase reducer (`idle | waiting | visible`, monotonic `opSeq` guard, deterministic `advance(deltaMs)`) matching `@monok-ui/core`
- `@monok-ui/mp/button-group` — `createMpButtonGroupModel()` zero-DOM WCAG 2.2 (`>=24px` target floor) ButtonGroup roving-focus controller matching `@monok-ui/core`
- `@monok-ui/mp/http-header` — `isValidMpHttpHeaderName()`, `isValidMpHttpHeaderValue()`, `parseMpCacheControlMaxAge()`, `parseMpContentDispositionFilename()` zero-DOM RFC 9110 header validators matching `@monok-ui/core`
- `@monok-ui/mp/etag` — `parseMpETag()`, `matchesMpETagWeak()`, `matchesMpIfNoneMatch()` zero-DOM RFC 9110 ETag parser & weak matcher matching `@monok-ui/core`
- `@monok-ui/mp/mime-type` — `parseMpMimeType()`, `matchesMpMimePattern()` zero-DOM RFC 9110 MIME parser & active-content safety guard matching `@monok-ui/core`
- `@monok-ui/mp/accept-language` — `parseMpAcceptLanguage()`, `negotiateMpLanguage()` zero-DOM RFC 9110 §12.5.4 negotiator with `q=0` exclusions before wildcard matching `@monok-ui/core`
- `@monok-ui/mp/safe-origin` — `parseMpSafeOrigin()`, `isMpAllowedOrigin()` zero-DOM WHATWG `Origin` triple parser with default-port normalization & anti-prefix-spoofing matching `@monok-ui/core`
- `@monok-ui/mp/csp-policy` — `parseMpCspPolicy()`, `auditMpCspPolicy()` zero-DOM W3C CSP Level 3 directive parser & security auditor (first-wins duplicate handling, unsafe script flags) matching `@monok-ui/core`
- `@monok-ui/mp/range-header` — `parseMpByteRangeHeader()` zero-DOM RFC 9110 §14.1.2 HTTP `Range: bytes=...` single-range parser matching `@monok-ui/core`
- `@monok-ui/mp/link-header` — `parseMpLinkHeader()`, `getMpPaginationLinks()` zero-DOM RFC 8288 quote- & angle-bracket-aware `Link:` header parser with scheme/control guards
- `@monok-ui/mp/content-encoding` — `parseMpAcceptEncoding()`, `negotiateMpContentEncoding()` zero-DOM RFC 9110 §12.5.3 `Accept-Encoding` negotiator (`q=0` exclusions before `*`, duplicate `q=` rejection)
- `@monok-ui/mp/highlight-match` — `splitMpHighlightSegments()` zero-DOM XSS-safe text-match highlighter with interval merging, zero RegExp injection, and Unicode-safe case folding
- `@monok-ui/mp/hsts-header` — `parseMpHstsHeader()`, `isMpHstsPreloadEligible()` zero-DOM RFC 6797 HSTS strict parser & preload eligibility checker
- `@monok-ui/mp/sfc/*` — **168** easycom Vue 3 SFC templates

## Vue 3 Easycom SFC Templates (168 Total)

| Category | Templates under `packages/mp/sfc/` |
| :--- | :--- |
| **Controls & Forms (38)** | `mk-button.vue`, `mk-button-group.vue`, `mk-split-button.vue`, `mk-countdown-button.vue`, `mk-inline-confirm.vue`, `mk-action-bar.vue`, `mk-copy-feedback.vue`, `mk-switch.vue`, `mk-checkbox.vue`, `mk-segment-group.vue`, `mk-stepper.vue`, `mk-range-slider.vue`, `mk-angle-slider.vue`, `mk-color-area.vue`, `mk-grid-list.vue`, `mk-search-bar.vue`, `mk-search-field.vue`, `mk-color-swatch-picker.vue`, `mk-shortcut-recorder.vue`, `mk-password-input.vue`, `mk-password-strength.vue`, `mk-input-group.vue`, `mk-number-field-bar.vue`, `mk-form-field.vue`, `mk-fieldset.vue`, `mk-date-range.vue`, `mk-time-field.vue`, `mk-editable.vue`, `mk-read-more.vue`, `mk-tag-input.vue`, `mk-chip.vue`, `mk-breadcrumbs.vue`, `mk-wizard.vue`, `mk-steps-progress.vue`, `mk-kbd.vue`, `mk-toolbar.vue`, `mk-pagination.vue`, `mk-feature-flag-row.vue` |
| **Layout & Display (55)** | `mk-card.vue`, `mk-list-cell.vue`, `mk-descriptions.vue`, `mk-data-list.vue`, `mk-divider.vue`, `mk-timeline.vue`, `mk-webhook-retry-timeline.vue`, `mk-activity-item.vue`, `mk-changelog-entry.vue`, `mk-relative-time.vue`, `mk-file-size.vue`, `mk-masked-value.vue`, `mk-slug-preview.vue`, `mk-csv-preview.vue`, `mk-json-path-pill.vue`, `mk-encoded-token-pill.vue`, `mk-shortcut-chord.vue`, `mk-highlight-text.vue`, `mk-search-snippet-card.vue`, `mk-avatar.vue`, `mk-avatar-group.vue`, `mk-tag.vue`, `mk-price.vue`, `mk-pricing-tier.vue`, `mk-pricing-comparison-row.vue`, `mk-billing-cycle-card.vue`, `mk-api-rate-limit-card.vue`, `mk-audit-export-card.vue`, `mk-domain-verify-card.vue`, `mk-csp-status-card.vue`, `mk-deploy-progress-card.vue`, `mk-code-block.vue`, `mk-shell-snippet-block.vue`, `mk-json-tree.vue`, `mk-collapse-item.vue`, `mk-disclosure-group.vue`, `mk-marquee.vue`, `mk-metric-tile.vue`, `mk-reorder-row.vue`, `mk-shortcuts-card.vue`, `mk-api-key-row.vue`, `mk-secret-rotation-row.vue`, `mk-webhook-delivery-row.vue`, `mk-webhook-secret-card.vue`, `mk-env-var-row.vue`, `mk-env-badge-strip.vue`, `mk-status-incident-card.vue`, `mk-incident-timeline-row.vue`, `mk-audit-log-entry.vue`, `mk-member-invite-row.vue`, `mk-session-device-row.vue`, `mk-dns-record-row.vue`, `mk-invoice-line-item.vue`, `mk-deployment-row.vue`, `mk-release-note-card.vue` |
| **Feedback & Status (48)** | `mk-banner.vue`, `mk-release-banner.vue`, `mk-offline-banner.vue`, `mk-quota-banner.vue`, `mk-maintenance-banner.vue`, `mk-retry-after-banner.vue`, `mk-rollback-banner.vue`, `mk-callout.vue`, `mk-notice-bar.vue`, `mk-error-summary.vue`, `mk-progress.vue`, `mk-progress-circle.vue`, `mk-meter.vue`, `mk-rate-limit-meter.vue`, `mk-quota-ratio.vue`, `mk-usage-quota-bar.vue`, `mk-team-seat-meter.vue`, `mk-sla-uptime-strip.vue`, `mk-queue-status.vue`, `mk-page-slice.vue`, `mk-ci-build-row.vue`, `mk-duration-badge.vue`, `mk-version-badge.vue`, `mk-http-cache-badge.vue`, `mk-etag-status-pill.vue`, `mk-mime-type-badge.vue`, `mk-accept-language-badge.vue`, `mk-origin-trust-badge.vue`, `mk-cors-origin-pill.vue`, `mk-api-endpoint-badge.vue`, `mk-csp-nonce-badge.vue`, `mk-csp-audit-badge.vue`, `mk-range-header-badge.vue`, `mk-hsts-status-badge.vue`, `mk-payload-encoding-pill.vue`, `mk-count-down.vue`, `mk-stopwatch.vue`, `mk-load-spinner.vue`, `mk-spinner.vue`, `mk-status-dot.vue`, `mk-result.vue`, `mk-empty.vue`, `mk-empty-card.vue`, `mk-skeleton.vue`, `mk-live-region.vue`, `mk-pull-hint.vue`, `mk-pull-refresh.vue`, `mk-load-more.vue` |
| **Overlays & Navigation (9)** | `mk-sheet.vue`, `mk-action-sheet.vue`, `mk-fab.vue`, `mk-back-top.vue`, `mk-external-link.vue`, `mk-navigation-rail.vue`, `mk-scroll-spy.vue`, `mk-sticky-header.vue`, `mk-stepper-nav.vue` |
| **Shared-machine components (14)** | `mk-input.vue`, `mk-select.vue`, `mk-combobox.vue`, `mk-field.vue`, `mk-options.vue`, `mk-dropdown-menu.vue`, `mk-popover.vue`, `mk-tooltip.vue`, `mk-dialog.vue`, `mk-popup.vue`, `mk-anchored.vue`, `mk-tabs.vue`, `mk-toaster.vue`, `mk-provider.vue` |

## `easycom` Setup (uni-app Vue 3)

Add the following rule to your `pages.json`:

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^mk-(.*)": "@monok-ui/mp/sfc/mk-$1.vue"
    }
  }
}
```

Import the compiled WXSS pack once in `App.vue` (no global `px` → `rpx` conversion):

```css
@import "../../design-packs/sculpted-solid/dist/mp/index.wxss";
```

## Single `<page-container>` OverlayHost Invariant

WeChat Mini-Program allows at most **one** `<page-container>` per page. Queue concurrent sheets/dialogs through a single shared host from `createMpOverlayHost()` and pass it to `<mk-sheet :host="overlayHost">` or `<mk-action-sheet :host="overlayHost">`.

```ts
import { createMpOverlayHost } from '@monok-ui/mp/overlay-host';

export const overlayHost = createMpOverlayHost();
```

When `allowInteractiveDismiss` is `false`, `handleLeaveAttempt()` emits `request-close` without popping the stack; the host app must call `overlayHost.approveDismiss(presentationId)` explicitly.

## `wizard`, `selection`, `date-range` & `number-format` Examples

```ts
import { createMpTagInputModel } from '@monok-ui/mp/tag-input';
import { createMpWizardModel } from '@monok-ui/mp/wizard';
import { createMpSelectionModel } from '@monok-ui/mp/selection';
import { createDateRangeModel, createDateRangePresets } from '@monok-ui/mp/date-range';
import { formatCurrency, formatCompactNumber, clampStepValue } from '@monok-ui/mp/number-format';

const wizard = createMpWizardModel({
  steps: [
    { id: 'account', label: 'Account' },
    { id: 'billing', label: 'Billing', optional: true },
    { id: 'review', label: 'Review' },
  ],
  linear: true,
  validateStep: (stepId) => (stepId === 'account' ? null : null),
});
wizard.next(); // advances, skipping disabled steps and updating progressPercent

const selection = createMpSelectionModel({
  keys: ['a', 'b', 'c'],
  disabledKeys: ['c'],
  mode: 'multiple',
});
selection.toggleAll(); // selects ['a', 'b']

const presets = createDateRangePresets('2026-12-26', { min: '2026-12-01', max: '2026-12-31' });
const range = createDateRangeModel({ min: '2026-12-01', max: '2026-12-31' });
range.applyPreset(presets[1]!);

formatCurrency(1234.5, { currency: 'USD' }); // "$1,234.50" (falls back safely without Intl)
formatCompactNumber(1500); // "1.5K"
clampStepValue(5.3, 0, 10, 0.5); // 5.5

const tags = createMpTagInputModel({ maxTags: 5 });
tags.addMany('React, vue; Angular\nreact'); // ['React', 'vue', 'Angular']

import { formatMpRelativeTime } from '@monok-ui/mp/relative-time';
formatMpRelativeTime(Date.now() - 5 * 60_000, { locale: 'en-US' }); // "5 minutes ago"
formatMpRelativeTime(Date.now() - 5 * 60_000, { locale: 'zh-CN' }); // "5分钟前"
formatMpRelativeTime(Date.now() - 5 * 60_000, { locale: 'ar' }); // "منذ 5 دقائق"

import { evaluateMpPasswordStrength } from '@monok-ui/mp/password-strength';
evaluateMpPasswordStrength('password'); // { score: 1, level: 'weak', label: 'Weak', percent: 25, ... }
evaluateMpPasswordStrength('Monok!UI#2026'); // { score: 4, level: 'very-strong', label: 'Very strong', percent: 100, ... }

import { getMpCalloutSemantics } from '@monok-ui/mp/callout';
getMpCalloutSemantics('danger'); // { tone: 'danger', role: 'alert', ariaLive: 'assertive' }

import { createMpTimeFieldModel } from '@monok-ui/mp/time-field';
const tf = createMpTimeFieldModel({ defaultValue: '14:30:45', includeSeconds: true, direction: 'rtl' });
tf.handleKey('ArrowLeft'); // advances activeSegment to 'minute' in RTL

import { createMpSearchFieldModel } from '@monok-ui/mp/search-field';
const sf = createMpSearchFieldModel({ maxRecent: 5 });
sf.setValue('Dialog');
sf.handleKey('Enter', false); // submits 'Dialog' and records deduplicated recent query

import { createMpColorSwatchModel, pickMpReadableCheckColor } from '@monok-ui/mp/color-swatch';
pickMpReadableCheckColor('#FACC15'); // '#111318' (WCAG 2.1 0.04045 luminance)
const picker = createMpColorSwatchModel({
  swatches: [{ value: '#0062d6', label: 'Cobalt' }, { value: '#facc15', label: 'Sun' }],
  columns: 2,
  direction: 'rtl',
});
picker.handleKey('ArrowLeft'); // moves focus forward in RTL

import { createMpNavigationRailModel } from '@monok-ui/mp/navigation-rail';
const rail = createMpNavigationRailModel({
  items: [{ id: 'home', label: 'Home' }, { id: 'inbox', label: 'Inbox' }],
  viewportWidthPx: 800,
});
rail.toggleExpanded(); // user override -> 'expanded'

import { createMpRangeSliderModel } from '@monok-ui/mp/range-slider';
const rangeSlider = createMpRangeSliderModel({
  min: 0,
  max: 100,
  step: 5,
  minDistance: 15,
  defaultValue: [20, 80],
});
rangeSlider.setThumb('start', 95); // clamped non-crossing -> 65
```

## Testing

```powershell
pnpm --filter @monok-ui/mp run build
pnpm --filter @monok-ui/mp run test
```

## License

MIT
