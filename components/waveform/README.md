# @monok-ui/waveform

Standalone audio seek bar drawn as vertical waveform bars for React, Vue, Angular, and React Native.

## Install

```sh
pnpm add @monok-ui/waveform
```

## React

```tsx
import { useState } from 'react';
import { Waveform } from '@monok-ui/waveform/react';
import '@monok-ui/waveform/styles.css';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];

export function Example() {
  const [position, setPosition] = useState(20);
  return <Waveform peaks={peaks} value={position} duration={100} onSeek={setPosition} />;
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Waveform } from '@monok-ui/waveform/vue';
import '@monok-ui/waveform/styles.css';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];
const position = ref(20);
</script>

<template>
  <Waveform :peaks="peaks" :value="position" :duration="100" @seek="position = $event" />
</template>
```

## Angular

```ts
import { Component, signal } from '@angular/core';
import { Waveform } from '@monok-ui/waveform/angular';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [Waveform],
  template: `<mk-waveform [peaks]="peaks" [value]="position()" [duration]="100" (seek)="position.set($event)" />`,
})
export class Example {
  peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];
  position = signal(20);
}
```

## React Native

```tsx
import { useState } from 'react';
import { Waveform } from '@monok-ui/waveform/react-native';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];

export function Example() {
  const [position, setPosition] = useState(20);
  return <Waveform peaks={peaks} value={position} duration={100} onSeek={setPosition} />;
}
```
