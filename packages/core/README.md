# `@monok-ui/core`

Zero-DOM, framework-agnostic state machines, kernel, and interruptible Presence primitives (`lib: ["ES2022"]`).

- **Version**: `0.2.0`
- **License**: MIT
- **Side effects**: `false`
- **Dependencies**: None

## Architecture

- `createStoreMachine` (`./kernel`): deterministic commit ordering (`compute -> commit -> notify -> deferred effects`), FIFO re-entrancy queue, explicit `replaceProps` vs. `patchProps`, render-time `deriveSnapshot`, named cancellable timers, and monotonic `nextOpSeq()` / `getOpSeq()`.
- `reducePresence` (`./primitives/presence`): interruptible `closed | entering | open | exiting` lifecycle guarded by `transitionId`.

## Exports

The root entrypoint `.` (`src/index.ts`) re-exports `./kernel`, `./primitives/presence`, `./primitives/toast-api`, and all machine modules under `src/machines/`:

- **Actions & forms**: `button`, `switch`, `checkbox`, `input`, `radio-group`, `select`, `combobox`, `slider`, `pin-input`, `date-picker`, `toggle-group`, `file-upload`, `number-field`, `wheel`
- **Overlays & menus**: `dialog`, `sheet-snap`, `popover`, `tooltip`, `hover-card`, `menu`, `command`, `toast`, `positioner`
- **Navigation, layout & display**: `tabs`, `accordion`, `pagination`, `calendar`, `progress`, `table-sort`, `reorder`, `breadcrumbs`, `avatar`, `pull-refresh`, `separator`, `skeleton-a11y`
- **Utilities**: `hotkeys`, `search-rank`, `i18n`, `byte-format`, `touch`

## Usage

```ts
import { createStoreMachine, createInitialPresence, reducePresence } from '@monok-ui/core';
```

## Scripts

```sh
pnpm --filter @monok-ui/core run build
pnpm --filter @monok-ui/core run typecheck
```
