# `@monok-ui/dom`

Framework-agnostic DOM normalization, shared overlay management, and attribute/event connectors bridging zero-DOM `@monok-ui/core` machines to React, Vue, Angular, and vanilla DOM.

- **License**: MIT
- **Side effects**: `false`
- **Dependencies**: `@monok-ui/core` only (zero framework or Design Pack dependencies)

## Package Exports

From [`package.json`](./package.json):

| Subpath | Source | Purpose |
| --- | --- | --- |
| `@monok-ui/dom` | [`src/index.ts`](./src/index.ts) | Barrel re-exporting all modules below (including [`src/live-announcer.ts`](./src/live-announcer.ts)) |
| `@monok-ui/dom/normalize` | [`src/normalize.ts`](./src/normalize.ts) | `isImeComposing`, `toReactProps`, `toVueProps`, `CanonicalAttrs`, `CanonicalEvents`, `DomPartProps` |
| `@monok-ui/dom/overlay-manager` | [`src/overlay-manager.ts`](./src/overlay-manager.ts) | `getOverlayManager`, `OverlayManager`, `OverlayLayerConfig`, `OverlayDismissReason` |
| `@monok-ui/dom/connectors` | [`src/connectors.ts`](./src/connectors.ts) | `connectButtonBehavior`, `connectAsyncButton`, `connectSwitch`, `connectDialog`, `connectTabs`, `connectCheckbox`, `connectInput`, `connectAccordion`, `bindDialogDocumentEffects` |
| `@monok-ui/dom/connectors-extra` | [`src/connectors-extra.ts`](./src/connectors-extra.ts) | `connectSlider`, `connectPinInput`, `connectToastViewport` |

### Live Announcer (re-exported from `@monok-ui/dom`)

[`src/live-announcer.ts`](./src/live-announcer.ts) provides an SSR-safe per-document screen-reader announcer (`announce`, `clearAnnouncements`, `destroyLiveAnnouncer`) managing `polite` and `assertive` live regions with `\u200B` toggling so repeated messages re-announce reliably. Note: `packages/dom/package.json` re-exports it from the root `.` entry (not a separate subpath export).

## Key Modules

### Normalization (`./normalize`)

- `isImeComposing(event)`: Guards keyboard handlers (`Enter`, `Escape`, arrows, `Backspace`) during CJK/IME composition by checking `isComposing`, `nativeEvent.isComposing`, and legacy `keyCode === 229`.
- `toReactProps(part)`: Maps canonical attrs (`class` → `className`, `for` → `htmlFor`, `tabindex` → `tabIndex`, `readonly` → `readOnly`, `maxlength` → `maxLength`, `minlength` → `minLength`, `inputmode` → `inputMode`, `autocomplete` → `autoComplete`) and events (`keydown` → `onKeyDown`, `focusin` → `onFocus`, `focusout` → `onBlur`, etc.).
- `toVueProps(part)`: Preserves canonical HTML attrs and normalizes event keys (`keydown` → `onKeydown`, `focusin` → `onFocusin`, etc.) for Vue `h()` / `v-bind`.

### Overlay Manager (`./overlay-manager`)

`getOverlayManager(doc?)` returns a per-document singleton stored on the document under `Symbol.for('monok-ui.overlay-manager')`—or a no-op stub in SSR environments without `document`. It coordinates:

- Topmost-layer `Escape` dismissal (ignoring events while `isImeComposing(event)` is true)
- Reference-counted `document.body.style.overflow` scroll locking
- Focus trapping (`Tab` / `Shift+Tab`) and focus restoration on unmount
- Background `aria-hidden="true"` and `inert` state synced across sibling `document.body` branches

`bindDialogDocumentEffects(options)` in `./connectors` is a convenience wrapper around `getOverlayManager().register(...)`.

### Connectors (`./connectors` & `./connectors-extra`)

Each connector accepts `(snapshot, send, ...)` from `@monok-ui/core` and returns canonical `DomPartProps` (`{ attrs, events? }`) tagged with `data-scope` and `data-part` for Design Pack CSS styling:

```ts
import { createSwitchMachine } from '@monok-ui/core';
import { connectSwitch, toReactProps } from '@monok-ui/dom';

const machine = createSwitchMachine({ defaultChecked: false });
const parts = connectSwitch(machine.getSnapshot(), machine.send, { labelId: 'notif-label' });
const trackProps = toReactProps(parts.track);
```

## Build & Typecheck

```sh
pnpm --filter @monok-ui/dom run build
pnpm --filter @monok-ui/dom run typecheck
```
