# Wave 24 OSS Benchmark: Lightweight i18n/RTL, WCAG 2.5.7 Reorder, Toolbar & Meter

- **Date**: 2026-12-26
- **Issue**: `MUI-P-109`
- **Referenced Projects**: React Aria (`I18nProvider`), Base UI (`DirectionProvider`, `Meter`, `Toolbar`, `ToggleGroup`), `dnd-kit`, Atlassian `pragmatic-drag-and-drop`, WAI-ARIA APG, WHATWG HTML `<meter>`

## Key Findings

1. **Decoupled i18n & RTL Direction (`React Aria`, `Base UI`)**
   - Headless components should never bundle heavy translation runtimes.
   - A tiny zero-DOM locale dictionary (`en-US`, `zh-CN`, `ar` built in) + automatic RTL language detection (`ar`, `he`, `fa`, `ur`, `yi`, `dv`, `ps`, `ku`) lets UI chrome strings (`Close`, `Cancel`, `Move up`, sort indicators, live announcements) and direction (`ltr`/`rtl`) flow uniformly into Web, React Native, and Mini-Programs.
   - User-supplied partial `overrides` allow drop-in integration with `i18next`, `react-intl`, or `vue-i18n`.

2. **WCAG 2.5.7 Accessible Reordering (`dnd-kit`, `pragmatic-drag-and-drop`)**
   - Native HTML drag-and-drop fails keyboard and screen-reader requirements, and `aria-grabbed` / `aria-dropeffect` are deprecated.
   - **WCAG 2.2 SC 2.5.7 (Dragging Movements)** mandates a single-pointer or button alternative alongside drag/keyboard reorder (`Move up` / `Move down` controls).
   - Keyboard lifecycle: `Space`/`Enter` picks up the item -> `ArrowUp`/`ArrowDown` moves position -> `Space`/`Enter` drops and commits -> `Escape` cancels and reverts to `originIndex`, emitting polite live-region announcements at every transition. Always guard `Enter`/`Escape` against active CJK IME composition (`isImeComposing`).

3. **Toolbar Roving Tabindex & RTL Arrow Mirroring (`WAI-ARIA APG`, `Base UI`)**
   - A `role="toolbar"` container exposes a **single tab stop** (`tabindex="0"` on the active item, `tabindex="-1"` on peers).
   - In horizontal orientation under `dir="rtl"`, `ArrowRight` moves to the **previous** logical item and `ArrowLeft` moves to the **next** logical item, matching visual progression. Vertical orientation always maps `ArrowDown` -> next and `ArrowUp` -> previous.
   - Extending the same machine with `toggleMode: 'none' | 'single' | 'multiple'` unifies `Toolbar` and `ToggleGroup` with zero duplication.

4. **Scalar Gauge Semantics (`Base UI Meter`, WHATWG `<meter>`)**
   - `role="meter"` represents a known bounded scalar measurement (storage quota, password strength, battery, signal quality), distinct from indeterminate/task `role="progressbar"` and strictly outside charting/data-viz scope.
   - Implementing the exact WHATWG `<meter>` threshold rules (`optimum < low`, `low <= optimum <= high`, `optimum > high`) produces deterministic `optimum | suboptimum | even-less-good` semantic states across all runtimes.

## Wave 24 Deliverables (`MUI-P-109..113`)

- `@monok-ui/core` subpaths `./i18n`, `./meter`, `./reorder`, `./toolbar` (**60 core subpaths milestone**)
- `@monok-ui/react/wave24` (`MonokI18nProvider`, `useMonokI18n`, `Meter`, `Toolbar`, `ReorderableList`)
- `@monok-ui/vue/wave24` (`provideMonokI18n`, `useMonokI18n`, `MkMeter`, `MkToolbar`, `MkReorderableList`)
- `@monok-ui/angular` (`MkMeterComponent`, `MkToolbarComponent` — **30 standalone components milestone**)
- `packages/conformance/src/goal-w24-i18n-reorder-toolbar-meter.test.ts`
- 3 MIT manifests (`@monok/i18n-provider`, `@monok/reorderable-list`, `@monok/toolbar-and-meter`)
