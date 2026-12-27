<script setup lang="ts">
import { MkButton, MkDropdownMenu, type VueMenuEntry } from '@monok-ui/vue';
import { SUBMENU_ITEMS, useLog } from '../log';

const { log, add } = useLog();
const items: VueMenuEntry[] = [
  { type: 'label', label: 'Project' },
  { id: 'edit', label: 'Edit', shortcut: 'E' },
  { id: 'archive', label: 'Archive', disabled: true },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('own') },
];
</script>

<template>
  <div>
    <MkDropdownMenu :items="items" @select="add($event.id)">
      <template #trigger><MkButton>Actions</MkButton></template>
    </MkDropdownMenu>
    <button type="button">After</button>
    <MkDropdownMenu :items="SUBMENU_ITEMS" @select="add($event.id)">
      <template #trigger><MkButton>More options</MkButton></template>
    </MkDropdownMenu>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
