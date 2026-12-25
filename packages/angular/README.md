# `@monok-ui/angular`

Angular 17+ Signals adapter binding zero-DOM `@monok-ui/core` behavior machines to standalone components and `ControlValueAccessor` form controls without requiring Zone.js.

- **Version**: `0.2.0`
- **License**: MIT
- **Side Effects**: `false`
- **Dependencies**: `@monok-ui/core`, `@monok-ui/design-sculpted-solid`, `@monok-ui/dom`, `@monok-ui/tokens`
- **Peer Dependencies**: `@angular/core >=17.0.0`, `@angular/forms >=17.0.0`

## Entrypoints

| Subpath | Source | Purpose |
| :--- | :--- | :--- |
| `.` | `src/index.ts` | Re-exports `machine-signal`, `components`, `primitives`, `wave4`, and `wave8`. |
| `./machine-signal` | `src/machine-signal.ts` | `createMachineSignal(machine)` and `MachineSignalBridge`. |
| `./components` | `src/components.ts` | Core standalone components (`mk-button`, `mk-switch`, `mk-dialog`, `mk-tabs`). |
| `./primitives` | `src/primitives.ts` | Form primitive components (`mk-checkbox`, `mk-input`). |

> Note: `wave4.ts` and `wave8.ts` are re-exported from the root entrypoint `.` rather than dedicated subpath keys in `package.json`.

## Signals Bridge (`./machine-signal`)

`createMachineSignal(machine)` wraps any `Machine<TSnapshot, TEvent, TProps>` from `@monok-ui/core` into a `MachineSignalBridge` exposing a readonly `snapshot: Signal<TSnapshot>`, `send`, `replaceProps`, `patchProps`, and `destroy` (unsubscribes and destroys the underlying machine).

## Components

- **Core (`src/components.ts`)**: `MkButtonComponent` (`mk-button`), `MkSwitchComponent` (`mk-switch`, `ControlValueAccessor`), `MkDialogComponent` (`mk-dialog`), `MkTabsComponent` (`mk-tabs`).
- **Primitives (`src/primitives.ts`)**: `MkCheckboxComponent` (`mk-checkbox`, `ControlValueAccessor`), `MkInputComponent` (`mk-input`, `ControlValueAccessor`).
- **Wave 4 (`src/wave4.ts`)**: `MkAccordionComponent` (`mk-accordion`), `MkSliderComponent` (`mk-slider`, `ControlValueAccessor`), `MkSelectComponent` (`mk-select`), `MkNumberInputComponent` (`mk-number-input`), `MkSegmentedControlComponent` (`mk-segmented-control`), `MkAlertDialogComponent` (`mk-alert-dialog`), `MkProgressComponent` (`mk-progress`), `MkRatingComponent` (`mk-rating`).
- **Wave 8 (`src/wave8.ts`)**: `MkCountDownComponent` (`mk-countdown`), `MkPriceComponent` (`mk-price`), `MkNoticeBarComponent` (`mk-notice-bar`), `MkResultComponent` (`mk-result`), `MkCarouselComponent` (`mk-carousel`), `MkTreeViewComponent` (`mk-tree-view`), `MkTagComponent` (`mk-tag`), `MkBannerComponent` (`mk-banner`).

## Scripts

```sh
pnpm --filter @monok-ui/angular run build
pnpm --filter @monok-ui/angular run typecheck
```

## License

MIT
