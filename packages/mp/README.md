# `@monok-ui/mp`

Official **uni-app & Mini-Program** platform connector for Monok UI: single page-level `OverlayHost`, WXSS-safe class helpers, `IndexBar` jump state model, and `easycom`-ready Vue 3 SFC templates.

## Subpath Exports

- `@monok-ui/mp` — re-exports `overlay-host`, `helpers`, and `index-bar`
- `@monok-ui/mp/overlay-host` — `createMpOverlayHost()` LIFO overlay stack controller
- `@monok-ui/mp/helpers` — `buildMpDesignClasses()`, `getMpButtonProps()`, `getMpSwitchProps()`, `getMpTargetCapabilities()`
- `@monok-ui/mp/index-bar` — `createIndexBarModel()` alphabetical/section jump controller
- `@monok-ui/mp/sfc/*` — Vue 3 SFC templates (`mk-button.vue`, `mk-switch.vue`, `mk-checkbox.vue`, `mk-sheet.vue`, `mk-action-sheet.vue`)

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

## `IndexBar` Helper

```ts
import { createIndexBarModel } from '@monok-ui/mp/index-bar';

const indexBar = createIndexBarModel(
  [
    { key: 'A', items: ['Apple', 'Apricot'] },
    { key: 'B', items: ['Banana'] },
  ],
  { idPrefix: 'contacts' }
);
indexBar.jumpTo('B');
// indexBar.getSnapshot().activeScrollId -> "contacts-B-1"
```

## License

MIT
