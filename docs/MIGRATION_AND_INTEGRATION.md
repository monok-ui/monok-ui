# Integration Guide

Install any work with your package manager or `monok add <style|style/component|component>`:

```sh
monok add liquid-glass/button
monok add player-card
monok add native-services --framework swift --platform ios
```

Frameworks and `react-native-svg` are optional peer dependencies. Import per-component subpaths when you want smaller bundles (especially on React Native / Metro).

## React

```tsx
import { Button } from '@monok-ui/liquid-glass/react/button';
import '@monok-ui/liquid-glass/styles.css';

export function SaveButton() {
  return <Button onPress={() => Promise.resolve()}>Save</Button>;
}
```

## Vue

```vue
<script setup lang="ts">
import { Button } from '@monok-ui/liquid-glass/vue/button';
import '@monok-ui/liquid-glass/styles.css';

const save = () => Promise.resolve();
</script>

<template>
  <Button :action="save">Save</Button>
</template>
```

## Angular

```ts
import { Component } from '@angular/core';
import { Button } from '@monok-ui/liquid-glass/angular/button';

@Component({
  selector: 'app-save',
  standalone: true,
  imports: [Button],
  template: '<mk-glass-button [action]="save">Save</mk-glass-button>',
})
export class SaveComponent {
  save = () => Promise.resolve();
}
```

Include `node_modules/@monok-ui/liquid-glass/dist/styles.css` in your Angular `styles` array.

## React Native (`>= 0.79`)

```tsx
import { Theme } from '@monok-ui/liquid-glass/react-native';
import { Button } from '@monok-ui/liquid-glass/react-native/button';
import { Switch } from '@monok-ui/liquid-glass/react-native/switch';

export function App() {
  return (
    <Theme>
      <Switch label="Haptic feedback" defaultChecked />
      <Button onPress={() => {}}>Continue</Button>
    </Theme>
  );
}
```

See [examples/apps/expo-rn-starter](../examples/apps/expo-rn-starter/README.md) for a minimal Expo starter.

## Optional `Theme` and motion

- On the web, components work without a provider and follow `prefers-color-scheme`. Wrap a subtree in `Theme` (`mode`, `preset`, `messages`) to override color mode, preset, or English UI text.
- For Liquid Glass drag/morph interactions on the web, call `enableGlassMotion()` from `@monok-ui/liquid-glass/motion`.
- Multiple styles and feature components can render on the same page; their CSS prefixes and Angular tags are isolated and overlays share one `OverlayManager`.
