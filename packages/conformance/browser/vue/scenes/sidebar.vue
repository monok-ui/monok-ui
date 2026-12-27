<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkSearchField, MkSidebar } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const open = ref(true);
const groups = [
  { items: [{ value: 'all', label: 'All notes', badge: 24 }, { value: 'shared', label: 'Shared' }] },
  { label: 'Folders', collapsible: true, items: [{ value: 'work', label: 'Work' }, { value: 'old', label: 'Old', disabled: true }, { value: 'home', label: 'Home' }] },
  { label: 'Tags', collapsible: true, defaultCollapsed: true, items: [{ value: 'red', label: 'Red' }] },
];
</script>

<template>
  <MkSidebar
    v-model:open="open"
    label="Sections"
    style="--mk-sidebar-height: 480px"
    default-value="all"
    :groups="groups"
    @update:model-value="add"
  >
    <template #header><MkSearchField aria-label="Find a section" /></template>
    <template #footer><MkButton variant="ghost">Settings</MkButton></template>
    <template #icon="{ item }"><template v-if="item.value === 'all' || item.value === 'shared'"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template></template>
    <div style="padding: 16px">
      <MkButton variant="surface" @click="open = !open">Toggle sidebar</MkButton>
      <output data-testid="log">{{ log }}</output>
    </div>
  </MkSidebar>
</template>
