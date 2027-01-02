# Integration

Install any work with your package manager or `monok add <style|style/component|component>`:

```sh
monok add liquid-glass/button
monok add cozy-island/select
monok add player-card
monok add native-services --framework swift --platform ios
```

Frameworks and `react-native-svg` are optional peer dependencies. Import per-component subpaths when you want smaller bundles.

## React

Liquid Glass and Cozy Island target **React only**. Feature components (`player-card`, `waveform`, `track-list`, `glow-tile`) also ship **Vue, Angular and React Native** builds; native services ship for **React Native**.

```tsx
import { Button } from '@monok-ui/liquid-glass/react/button';
import '@monok-ui/liquid-glass/styles.css';

export function SaveButton() {
  return <Button variant="filled" onClick={() => console.log('saved')}>Save</Button>;
}
```

## Vue, Angular and React Native with feature components

```vue
<script setup lang="ts">
import { PlayerCard } from '@monok-ui/player-card/vue';
import '@monok-ui/player-card/styles.css';
</script>

<template>
  <PlayerCard title="Track" :duration="100" />
</template>
```

```ts
import { Component } from '@angular/core';
import { PlayerCard } from '@monok-ui/player-card/angular';

@Component({
  selector: 'app-player',
  standalone: true,
  imports: [PlayerCard],
  template: '<mk-player-card title="Track" [duration]="100" />',
})
export class PlayerComponent {}
```

Include `node_modules/@monok-ui/player-card/dist/styles.css` in your Angular `styles` array.

On React Native, import the feature component's `/react-native` entry (and `/styles.css` is not used there):

```tsx
import { PlayerCard } from '@monok-ui/player-card/react-native';
```

See [examples/apps/expo-rn-starter](../examples/apps/expo-rn-starter/README.md) for a minimal Expo example.

## Light, dark and text

- **Liquid Glass**: follows `data-theme="light"` or `data-theme="dark"` on any ancestor, and the system setting without one. English text is replaced through props.
- **Cozy Island**: the same `data-theme`, or `ThemeProvider` to switch and remember it. `messages` on a component or on `ThemeProvider` replaces text. The app loads the font Nunito itself.
- Multiple works can render on the same page; their CSS prefixes and Angular tags are isolated and overlays share one `OverlayManager`.
