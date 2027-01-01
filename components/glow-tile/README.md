# @monok-ui/glow-tile

Standalone icon button lit in its own color for React, Vue, Angular, and React Native.

## Install

```sh
pnpm add @monok-ui/glow-tile
```

## React

```tsx
import { GlowTile } from '@monok-ui/glow-tile/react';
import '@monok-ui/glow-tile/styles.css';
import { Mic } from 'lucide-react';

export function Example() {
  return (
    <GlowTile label="Record" glow="#e0486e" aria-pressed={true}>
      <Mic aria-hidden="true" />
    </GlowTile>
  );
}
```

## Vue

```vue
<script setup lang="ts">
import { GlowTile } from '@monok-ui/glow-tile/vue';
import '@monok-ui/glow-tile/styles.css';
import { Mic } from '@lucide/vue';
</script>

<template>
  <GlowTile label="Record" glow="#e0486e" aria-pressed="true">
    <Mic aria-hidden="true" />
  </GlowTile>
</template>
```

## Angular

```ts
import { Component } from '@angular/core';
import { GlowTile } from '@monok-ui/glow-tile/angular';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [GlowTile],
  template: `<mk-glow-tile label="Record" glow="#e0486e" [pressed]="true"></mk-glow-tile>`,
})
export class Example {}
```

## React Native

```tsx
import { GlowTile } from '@monok-ui/glow-tile/react-native';
import { Mic } from 'lucide-react-native';

export function Example() {
  return (
    <GlowTile label="Record" glow="#e0486e" pressed={true}>
      <Mic size={26} color="#FAFAFC" />
    </GlowTile>
  );
}
```
