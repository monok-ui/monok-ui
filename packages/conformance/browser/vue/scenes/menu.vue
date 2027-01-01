<script setup lang="ts">
import { Button, DropdownMenu, type VueMenuEntry } from '@monok-style/vue';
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
    <DropdownMenu :items="items" @select="add($event.id)">
      <template #trigger><Button>Actions</Button></template>
    </DropdownMenu>
    <button type="button">After</button>
    <DropdownMenu :items="SUBMENU_ITEMS" @select="add($event.id)">
      <template #trigger><Button>More options</Button></template>
    </DropdownMenu>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
