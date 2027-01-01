# @monok-ui/player-card

Standalone responsive audio player card for React, Vue, Angular, and React Native.

## Install

```sh
pnpm add @monok-ui/player-card
```

## React

```tsx
import { useState } from 'react';
import { PlayerCard } from '@monok-ui/player-card/react';
import '@monok-ui/player-card/styles.css';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];

export function Example() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(20);
  return (
    <PlayerCard
      title="Night Drive"
      subtitle="Studio Session"
      cover={<img src="/cover.jpg" alt="" />}
      playing={playing}
      onPlayingChange={setPlaying}
      position={position}
      duration={180}
      onSeek={setPosition}
      peaks={peaks}
    />
  );
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PlayerCard } from '@monok-ui/player-card/vue';
import '@monok-ui/player-card/styles.css';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];
const playing = ref(false);
const position = ref(20);
</script>

<template>
  <PlayerCard
    title="Night Drive"
    subtitle="Studio Session"
    cover="/cover.jpg"
    :playing="playing"
    :position="position"
    :duration="180"
    :peaks="peaks"
    @update:playing="playing = $event"
    @seek="position = $event"
  />
</template>
```

## Angular

```ts
import { Component, signal } from '@angular/core';
import { PlayerCard } from '@monok-ui/player-card/angular';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [PlayerCard],
  template: `
    <mk-player-card
      title="Night Drive"
      subtitle="Studio Session"
      cover="/cover.jpg"
      [playing]="playing()"
      [position]="position()"
      [duration]="180"
      [peaks]="peaks"
      (playingChange)="playing.set($event)"
      (seek)="position.set($event)"
    />
  `,
})
export class Example {
  peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];
  playing = signal(false);
  position = signal(20);
}
```

## React Native

```tsx
import { useState } from 'react';
import { Image } from 'react-native';
import { PlayerCard } from '@monok-ui/player-card/react-native';

const peaks = [0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3];

export function Example() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(20);
  return (
    <PlayerCard
      title="Night Drive"
      subtitle="Studio Session"
      cover={<Image source={{ uri: 'https://example.com/cover.jpg' }} style={{ width: '100%', height: '100%' }} />}
      playing={playing}
      onPlayingChange={setPlaying}
      position={position}
      duration={180}
      onSeek={setPosition}
      peaks={peaks}
    />
  );
}
```
