# `@monok-ui/mp`

Official **uni-app & Mini-Program** platform connector for Monok UI: single page-level `OverlayHost`, WXSS-safe class helpers, pure zero-DOM ES2022 headless state/utility modules (including `date-range` and `number-format`), and **30** `easycom`-ready Vue 3 SFC templates.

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
- `@monok-ui/mp/sfc/*` — 30 easycom Vue 3 SFC templates

## Vue 3 Easycom SFC Templates (30 Total)

| Category | Templates under `packages/mp/sfc/` |
| :--- | :--- |
| **Controls & Forms** | `mk-button.vue`, `mk-switch.vue`, `mk-checkbox.vue`, `mk-stepper.vue`, `mk-search-bar.vue`, `mk-password-input.vue`, `mk-form-field.vue`, `mk-date-range.vue`, `mk-editable.vue` |
| **Layout & Display** | `mk-card.vue`, `mk-list-cell.vue`, `mk-descriptions.vue`, `mk-divider.vue`, `mk-timeline.vue`, `mk-avatar-group.vue`, `mk-tag.vue`, `mk-price.vue`, `mk-code-block.vue`, `mk-collapse-item.vue` |
| **Feedback & Status** | `mk-banner.vue`, `mk-notice-bar.vue`, `mk-progress.vue`, `mk-count-down.vue`, `mk-result.vue`, `mk-empty.vue`, `mk-skeleton.vue`, `mk-live-region.vue` |
| **Overlays & Actions** | `mk-sheet.vue`, `mk-action-sheet.vue`, `mk-fab.vue` |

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

## `date-range` & `number-format` Examples

```ts
import { createDateRangeModel, createDateRangePresets } from '@monok-ui/mp/date-range';
import { formatCurrency, formatCompactNumber, clampStepValue } from '@monok-ui/mp/number-format';

const presets = createDateRangePresets('2026-12-26', { min: '2026-12-01', max: '2026-12-31' });
const range = createDateRangeModel({ min: '2026-12-01', max: '2026-12-31' });
range.applyPreset(presets[1]!);

formatCurrency(1234.5, { currency: 'USD' }); // "$1,234.50" (falls back safely without Intl)
formatCompactNumber(1500); // "1.5K"
clampStepValue(5.3, 0, 10, 0.5); // 5.5
```

## Testing

```powershell
pnpm --filter @monok-ui/mp run build
pnpm --filter @monok-ui/mp run test
```

## License

MIT
