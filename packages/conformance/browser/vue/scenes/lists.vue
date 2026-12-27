<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkColorWell, MkReorderList } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const controlledColor = ref('#34C759');
const items = [
  { id: 'alpha', label: 'Alpha', description: 'First item' },
  { id: 'beta', label: 'Beta', description: 'Second item' },
  { id: 'gamma', label: 'Gamma', description: 'Third item' },
  { id: 'delta', label: 'Delta', description: 'Fourth item' },
];
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 20px; max-width: 420px; padding: 16px">
    <MkReorderList
      aria-label="Priority tasks"
      :items="items"
      @reorder="add(`order:${$event.join(',')}`)"
    />
    <div style="display: flex; align-items: center; gap: 16px">
      <MkColorWell label="Accent color" default-value="#007AFF" @update:model-value="add(`col:${$event}`)" />
      <MkColorWell
        label="Border color"
        :model-value="controlledColor"
        @update:model-value="controlledColor = $event; add(`ccol:${$event}`)"
      />
      <MkButton variant="surface" size="sm" @click="controlledColor = '#FF3B30'">Set red</MkButton>
      <MkColorWell label="Locked color" default-value="#8E8E93" disabled />
    </div>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
