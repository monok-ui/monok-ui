# `@monok-ui/core`

Zero-DOM, framework-agnostic state machines and presence primitives powering Monok UI across Web, Angular Signals, React Native, uni-app, and Light DOM Web Components.

- **Version**: `0.2.0`
- **License**: MIT
- **Side Effects**: `false`
- **Dependencies**: None

## Architecture & Guarantees

`createStoreMachine` (`./kernel`) provides a lightweight store kernel with:

- Deterministic commit ordering (`compute -> commit -> notify -> deferred effects`).
- FIFO re-entrancy queue for nested synchronous `send()` calls.
- Explicit `replaceProps(nextProps)` vs. `patchProps(partial)` semantics.
- Pure render-time `deriveSnapshot(liveProps?)` for React 18/19 StrictMode and concurrent rendering safety.
- Named cancellable timers (`schedule` / `cancelTimer`), monotonic `nextOpSeq()` / `getOpSeq()` async race guards, and `destroy()` / `revive()`.

`reducePresence` (`./presence`) models interruptible open/close lifecycle phases (`closed`, `entering`, `open`, `exiting`) with `transitionId` staleness protection and `immediate` / `animated` modes.

## Exports (45 subpaths)

The root entrypoint `.` (`src/index.ts`) re-exports `./kernel`, `./presence`, and all 42 machine modules. Each module is also importable directly for tree-shaking:

- **Kernel & Primitives**: `./kernel`, `./presence`
- **Actions & Form Controls**: `./button`, `./switch`, `./checkbox`, `./input`, `./radio-group`, `./select`, `./combobox`, `./slider`, `./stepper`, `./pin-input`, `./rating`, `./hold-to-confirm`, `./file-upload`, `./signature`, `./color`, `./mentions`, `./transfer`
- **Overlays & Menus**: `./dialog`, `./sheet-snap`, `./popover`, `./tooltip`, `./hover-card`, `./menu`, `./context-menu`, `./command`, `./toast`, `./tour`
- **Navigation, Layout & Display**: `./tabs`, `./accordion`, `./collapsible`, `./pagination`, `./carousel`, `./cascader`, `./tree-view`, `./calendar`, `./date-range`, `./countdown`, `./progress`, `./swipe-row`, `./floating-bubble`, `./virtual-list`, `./splitter`

## Usage

```ts
import { createStoreMachine, createInitialPresence, reducePresence } from '@monok-ui/core';
import type { Machine } from '@monok-ui/core/kernel';
```

## Scripts

```sh
pnpm --filter @monok-ui/core run build
pnpm --filter @monok-ui/core run typecheck
```

## License

MIT
