# @monok-ui/track-list

Standalone track list with covers, duration, active highlight, and animated playing bars for React, Vue, Angular, and React Native.

## Install

```sh
pnpm add @monok-ui/track-list
```

## React

```tsx
import { useState } from 'react';
import { TrackList } from '@monok-ui/track-list/react';
import '@monok-ui/track-list/styles.css';

const tracks = [
  { id: '1', title: 'First Track', artist: 'Artist', duration: 185 },
  { id: '2', title: 'Second Track', artist: 'Artist', duration: 242 },
];

export function Example() {
  const [currentId, setCurrentId] = useState('1');
  const [playing, setPlaying] = useState(true);
  return (
    <TrackList
      aria-label="Queue"
      tracks={tracks}
      currentId={currentId}
      playing={playing}
      onTrackPress={(id) => {
        setPlaying(id === currentId ? !playing : true);
        setCurrentId(id);
      }}
    />
  );
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { TrackList } from '@monok-ui/track-list/vue';
import '@monok-ui/track-list/styles.css';

const tracks = [
  { id: '1', title: 'First Track', artist: 'Artist', duration: 185 },
  { id: '2', title: 'Second Track', artist: 'Artist', duration: 242 },
];
const currentId = ref('1');
const playing = ref(true);
function onPress(id: string) {
  playing.value = id === currentId.value ? !playing.value : true;
  currentId.value = id;
}
</script>

<template>
  <TrackList aria-label="Queue" :tracks="tracks" :current-id="currentId" :playing="playing" @track-press="onPress" />
</template>
```

## Angular

```ts
import { Component, signal } from '@angular/core';
import { TrackList } from '@monok-ui/track-list/angular';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [TrackList],
  template: `
    <mk-track-list
      aria-label="Queue"
      [tracks]="tracks"
      [currentId]="currentId()"
      [playing]="playing()"
      (trackPress)="onPress($event)"
    />
  `,
})
export class Example {
  tracks = [
    { id: '1', title: 'First Track', artist: 'Artist', duration: 185 },
    { id: '2', title: 'Second Track', artist: 'Artist', duration: 242 },
  ];
  currentId = signal('1');
  playing = signal(true);
  onPress(id: string) {
    this.playing.set(id === this.currentId() ? !this.playing() : true);
    this.currentId.set(id);
  }
}
```

## React Native

```tsx
import { useState } from 'react';
import { TrackList } from '@monok-ui/track-list/react-native';

const tracks = [
  { id: '1', title: 'First Track', artist: 'Artist', duration: 185 },
  { id: '2', title: 'Second Track', artist: 'Artist', duration: 242 },
];

export function Example() {
  const [currentId, setCurrentId] = useState('1');
  const [playing, setPlaying] = useState(true);
  return (
    <TrackList
      accessibilityLabel="Queue"
      tracks={tracks}
      currentId={currentId}
      playing={playing}
      onTrackPress={(id) => {
        setPlaying(id === currentId ? !playing : true);
        setCurrentId(id);
      }}
    />
  );
}
```
