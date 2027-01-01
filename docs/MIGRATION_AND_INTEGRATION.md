# Migration & Cross-Platform Integration Guide

> **Notice (2027-01-02):** These examples show today's existing packages (`packages/{react,vue,angular,react-native}` and `design-packs/`). Four feature components have moved to `components/` under [independent styles and feature components](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md). **uni-app** and **Web Components** have been removed.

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
- **Keyboard direction**: horizontal carousels detect `dir="rtl"` on the host or nearest `[dir]` ancestor and map `ArrowLeft` → `next()` and `ArrowRight` → `prev()`.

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
- **IME safety**: keyboard handlers across `@monok-ui/dom` ignore `Enter`/`Escape`/arrow events during active CJK composition (`isComposing` / `keyCode === 229`).
