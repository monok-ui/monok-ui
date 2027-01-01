# `@monok-ui/dom`

Framework-agnostic DOM helpers, normalization, and shared overlay management bridging `@monok-ui/core` to React, Vue, Angular, and vanilla DOM.

- **Version**: `0.2.0`
- **License**: MIT
- **Side effects**: `false`
- **Dependencies**: `@monok-ui/core`

## Exports

| Subpath | Purpose |
| --- | --- |
| `@monok-ui/dom` | Re-exports all modules from `src/index.ts` |
| `@monok-ui/dom/normalize` | `isImeComposing`, `toReactProps`, `toVueProps`, `CanonicalAttrs`, `CanonicalEvents`, `DomPartProps` |
| `@monok-ui/dom/overlay-manager` | `getOverlayManager`, `OverlayManager`, `OverlayLayerConfig`, `OverlayDismissReason` |
| `@monok-ui/dom/connectors` | `connectAsyncButton`, `connectSwitch`, `connectDialog`, `connectTabs`, `connectCheckbox`, `connectInput` |
| `@monok-ui/dom/connectors-extra` | `connectToastViewport` |

Additional root-exported modules cover fields, floating positioning, hotkeys, menus, pickers, tables, wheel scrolling, sheet dragging, bars, chat, lists, toaster, and DOM bindings (`src/bindings.ts`).

## Shared `OverlayManager`

`getOverlayManager(doc?)` stores one singleton per document under `Symbol.for('monok-ui.overlay-manager')` so independently versioned works share Escape dismissal, focus trapping, scroll locking, and sibling `inert`/`aria-hidden` state. In SSR environments without `document`, it returns a no-op stub.

## Usage

```ts
import { createSwitchMachine } from '@monok-ui/core';
import { connectSwitch, toReactProps } from '@monok-ui/dom';

const machine = createSwitchMachine({ defaultChecked: false });
const parts = connectSwitch(machine.getSnapshot(), machine.send, { labelId: 'alerts-label' });
const trackProps = toReactProps(parts.track);
```

## Scripts

```sh
pnpm --filter @monok-ui/dom run build
pnpm --filter @monok-ui/dom run typecheck
```
