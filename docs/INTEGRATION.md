# Integration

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
  return <Button variant="filled" onClick={() => console.log('saved')}>Save</Button>;
}
```

Liquid Glass and Cozy Island exist for React only. The other platforms below use Sculpted Solid.

## Vue

```vue
<script setup lang="ts">
import { Button } from '@monok-ui/sculpted-solid/vue/button';
import '@monok-ui/sculpted-solid/styles.css';

const save = () => Promise.resolve();
</script>

<template>
  <Button :action="save">Save</Button>
</template>
```

## Angular

```ts
import { Component } from '@angular/core';
import { Button } from '@monok-ui/sculpted-solid/angular/button';

@Component({
  selector: 'app-save',
  standalone: true,
  imports: [Button],
  template: '<mk-solid-button [action]="save">Save</mk-solid-button>',
})
export class SaveComponent {
  save = () => Promise.resolve();
}
```

Include `node_modules/@monok-ui/sculpted-solid/dist/styles.css` in your Angular `styles` array.

## React Native (`>= 0.79`)

```tsx
import { Theme } from '@monok-ui/sculpted-solid/react-native';
import { Button } from '@monok-ui/sculpted-solid/react-native/button';
import { Switch } from '@monok-ui/sculpted-solid/react-native/switch';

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

## Light, dark and text

- On the web, components work without a provider and follow `prefers-color-scheme`.
- **Liquid Glass**: `data-theme="light"` or `data-theme="dark"` on any ancestor overrides it. English text is replaced through props.
- **Cozy Island**: the same `data-theme`, or `ThemeProvider` to switch and remember it. `messages` on a component or on `ThemeProvider` replaces text. The app loads the font Nunito itself.
- **Sculpted Solid**: wrap a subtree in `Theme` (`mode`, `preset`, `messages`) to override color mode, preset, or English UI text.
- Multiple styles and feature components can render on the same page; their CSS prefixes and Angular tags are isolated and overlays share one `OverlayManager`.
