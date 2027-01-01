# Migration & Cross-Platform Integration Guide

> **Notice (2027-01-02):** These examples show today's existing packages (`packages/{react,vue,angular,react-native,mp,wc}` and `design-packs/`). No code has moved yet under [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). **uni-app** (`@monok-ui/mp`) and **Web Components** (`@monok-ui/wc`) are paused (no new work).

Copy-paste integration examples for every Monok UI runtime target, plus cross-platform guidance for RTL (`dir="rtl"`), Windows High Contrast Mode (`forced-colors: active`), and mobile WebViews.

For architecture background see [ARCHITECTURE.md](./ARCHITECTURE.md) and [ADR-001-STYLING.md](./ADR-001-STYLING.md).

## Optional Design Packs

Import the default Sculpted Solid stylesheet or swap/layer optional Design Packs using explicit `data-mk-design` scopes:

```ts
import '@monok-ui/styles/monok.css'; // Sculpted Solid (default, data-mk-design="solid")
// Optional packs:
import '@monok-ui/design-editorial/index.css'; // Zero-blur serif ink (data-mk-design="editorial")
import '@monok-ui/design-liquid-glass/index.css'; // Optical glass + fallbacks (data-mk-design="glass")
```

For tree-shaken imports, every pack also exports per-component CSS files (e.g. `@monok-ui/design-editorial/carousel.css`, `@monok-ui/design-liquid-glass/avatar-group.css`).

## React 18 / 19

`@monok-ui/react` ships `'use client'` bindings powered by `@monok-ui/core` and `@monok-ui/dom`.

```tsx
import '@monok-ui/styles/monok.css';
import { MonokProvider, Button } from '@monok-ui/react';

export function App() {
  return (
    <MonokProvider design="solid" preset="crisp" mode="light">
      <Button
        variant="primary"
        size="md"
        onPress={async () => {
          await fetch('/api/save', { method: 'POST' });
        }}
      >
        Save changes
      </Button>
    </MonokProvider>
  );
}
```

> Migrating from Radix/Base UI? Replace global theme providers with `<MonokProvider design="..." preset="..." mode="...">`. Multiple Design Packs can coexist on the same page by nesting providers with different `design` attributes.

## Vue 3.5+

`@monok-ui/vue` requires `vue >= 3.5.0`. Pass async handlers via the `:action` prop instead of `@press` so Vue's `@press -> props.onPress` event convention never double-invokes side effects.

```vue
<script setup lang="ts">
import '@monok-ui/styles/monok.css';
import { MonokProvider, MkButton } from '@monok-ui/vue';

async function save() {
  await fetch('/api/save', { method: 'POST' });
}
</script>

<template>
  <MonokProvider design="solid" preset="crisp" mode="light">
    <MkButton variant="primary" size="md" :action="save">
      Save changes
    </MkButton>
  </MonokProvider>
</template>
```

## Angular 17–19 (Signals, Standalone)

`@monok-ui/angular` ships standalone components and a pure Signal bridge (`createMachineSignal`) with zero Zone.js requirement.

```ts
import { Component, OnDestroy } from '@angular/core';
import { createSwitchMachine } from '@monok-ui/core';
import { MkButtonComponent, createMachineSignal } from '@monok-ui/angular';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [MkButtonComponent],
  template: `
    <div data-mk-design="solid" data-mk-preset="crisp" data-mk-mode="light">
      <mk-button variant="primary" size="md" (click)="toggle()">
        Notifications: {{ sw.snapshot().checked ? 'On' : 'Off' }}
      </mk-button>
    </div>
  `,
})
export class SettingsComponent implements OnDestroy {
  readonly sw = createMachineSignal(createSwitchMachine({ defaultChecked: true }));

  toggle() {
    this.sw.send({ type: 'TOGGLE' });
  }

  ngOnDestroy() {
    this.sw.destroy();
  }
}
```

Include `@monok-ui/styles/monok.css` in your global stylesheet or `angular.json` `styles` array.

## Light DOM Web Components (Svelte, Solid, Astro, Vanilla — paused)

`@monok-ui/wc` provides non-destructive Light DOM enhancers that never clear, replace, or reorder framework-owned child DOM nodes. Import per-element `/register` entrypoints (`package.json` keeps `"sideEffects": ["**/*register.js", "**/*.css"]`).

```html
<div data-mk-design="editorial">
  <mk-wc-carousel loop label="Highlights">
    <div data-part="slide">Slide 1</div>
    <div data-part="slide">Slide 2</div>
    <button type="button" data-part="prev">Prev</button>
    <button type="button" data-part="next">Next</button>
    <button type="button" data-part="dot" aria-label="Go to slide 1"></button>
    <button type="button" data-part="dot" aria-label="Go to slide 2"></button>
  </mk-wc-carousel>
</div>

<script type="module">
  import '@monok-ui/design-editorial/index.css';
  import '@monok-ui/wc/carousel/register';
  import '@monok-ui/wc/timeline/register';
  import '@monok-ui/wc/code-block/register';
  import '@monok-ui/wc/password-input/register';
</script>
```

Available Wave 14 elements include `<mk-wc-carousel>`, `<mk-wc-timeline>`, `<mk-wc-code-block>`, and `<mk-wc-password-input>`. `@monok-ui/wc` is paused (no new work).

## uni-app & Mini-Program Easycom SFCs (paused)

Import the WXSS-safe stylesheet once in `App.vue`, configure `easycom` in `pages.json`, and use pure zero-DOM state models from `@monok-ui/mp`:

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^mk-(.*)$": "@monok-ui/mp/sfc/mk-$1.vue"
    }
  }
}
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { createDateRangePresets } from '@monok-ui/mp/date-range';

const range = ref<{ start: string | null; end: string | null }>({ start: null, end: null });
const presets = createDateRangePresets('2026-12-26');
const query = ref('');
</script>

<template>
  <view class="mk-design-solid mk-design-solid--crisp mk-mode-light">
    <mk-search-bar v-model="query" placeholder="Search orders" show-cancel />
    <mk-date-range v-model="range" :presets="presets" />
    <mk-progress :percent="64" show-label />
  </view>
</template>
```

Zero-DOM helpers under `@monok-ui/mp` (`createDateRangeModel`, `createCarouselModel`, `createPickerModel`, `createCountdownModel`, `createSwipeCellModel`, `createIndexBarModel`, `validateForm`) contain no `window`/`document` globals and run identically in Mini-Program JS workers, App-Vue, H5, and Node tests.

## React Native

`packages/react-native/package.json` currently declares `react-native >= 0.73.0`; under the accepted note, the minimum rises to `0.79` for package `exports` once works ship as packages.

Wrap your app root with `MonokNativeProvider` so sheets and dialogs mount through its built-in portal host (avoiding RN `<Modal>` freeze issues):

```tsx
import { MonokNativeProvider, Button } from '@monok-ui/react-native';

export function App() {
  return (
    <MonokNativeProvider design="solid" preset="crisp" mode="light">
      <Button variant="primary" size="md" onPress={() => {}}>
        Continue
      </Button>
    </MonokNativeProvider>
  );
}
```

For custom views, pull style helpers directly from `@monok-ui/styles/rn`.

## RTL (`dir="rtl"`)

Set `dir="rtl"` on `<html>` or any subtree container:

- **CSS logical properties**: Design Packs use `margin-inline-*`, `padding-inline-*`, `border-inline-*`, `inset-inline-*`, `border-end-*-radius`, and `text-align: start`, so tabs, toasts, timelines, avatar stacks, and carousels mirror automatically.
- **Physical motion exceptions**: Transforms such as the Liquid Glass switch thumb flip explicitly under `[dir="rtl"]`.
- **Keyboard direction**: `<mk-wc-carousel>` detects `dir="rtl"` on the host or nearest `[dir]` ancestor and maps `ArrowLeft` → `next()` and `ArrowRight` → `prev()`.

## Windows High Contrast Mode (`forced-colors: active`)

Design Packs include scoped `@media (forced-colors: active)` rules using CSS system colors (`Canvas`, `CanvasText`, `ButtonText`, `Highlight`, `HighlightText`, `GrayText`):

- Interactive borders, focus outlines, badges, dialogs, toasts, timelines, and code blocks remain crisp and legible.
- Optical Liquid Glass surfaces disable `backdrop-filter`, remove box shadows, and switch to solid `Canvas` surfaces with `ButtonText` borders.
- Disabled controls restore `opacity: 1` with `GrayText` instead of washed-out translucency.

## Mobile WebView Polish

When embedding Monok UI inside iOS `WKWebView`, Android `WebView`, or mini-app H5 shells:

- **Viewport meta**: include `viewport-fit=cover` so `env(safe-area-inset-*)` resolves for notched devices.
- **Dynamic viewport height**: size full-screen shells and sheets with `min-block-size: 100dvh` (with `100vh` fallback when targeting older WebViews) instead of fixed `100vh` to avoid URL-bar clipping.
- **Safe-area insets**: built-in bottom sheets and toast viewports pad with `env(safe-area-inset-bottom, 0px)` and side insets (mirrored for `[dir="rtl"]`).
- **Tap ergonomics**: interactive controls apply `touch-action: manipulation` (removing the 300ms double-tap delay) and `-webkit-tap-highlight-color: transparent` on buttons.
- **IME safety**: keyboard handlers across `@monok-ui/dom`, `@monok-ui/wc`, and `<mk-search-bar>` ignore `Enter`/`Escape`/arrow events during active CJK composition (`isComposing` / `keyCode === 229`).
