<script setup lang="ts">
import { ref } from 'vue';
import { MkBackButton, MkList, MkListItem, MkNavigationBar, MkScrollEdge, MkSearchField, MkSwitch, MkTabBar, MkToolbar } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const tab = ref('home');
const query = ref('');
</script>

<template>
  <div data-testid="scroller" style="block-size: 460px; inline-size: 390px; max-inline-size: 100%; overflow: auto; margin: auto">
    <MkNavigationBar title="Library" subtitle="12 albums" large-title :heading-level="2">
      <template #leading><MkBackButton label="Home" @click="add('back')" /></template>
      <template #trailing><button style="background: none; color: inherit" @click="add('add')">Add</button></template>
      <template #below>
        <MkSearchField v-model="query" cancelable @submit="add(`find:${$event}`)" @cancel="add('cancel')" />
      </template>
    </MkNavigationBar>
    <MkList header="Recent" footer="From the last month">
      <MkListItem title="Wi-Fi" value="Office" pressable chevron @press="add('wifi')">
        <template #icon><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
      </MkListItem>
      <MkListItem title="Airplane mode">
        <template #icon><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
        <template #action><MkSwitch aria-label="Airplane mode" /></template>
      </MkListItem>
      <MkListItem title="Manual" description="Opens in the browser" href="#manual" />
      <MkListItem title="Off" disabled pressable @press="add('never')" />
      <MkListItem title="Reset" destructive pressable @press="add('reset')" />
    </MkList>
    <p v-for="index in 8" :key="index">Row {{ index }}</p>
    <div style="position: sticky; inset-block-end: 12px; z-index: 20; display: grid; gap: 12px">
      <MkToolbar
        aria-label="Editing"
        :items="[
          [
            { id: 'undo', label: 'Undo' },
            { id: 'redo', label: 'Redo', disabled: true },
            { id: 'bold', label: 'Bold', pressed: true },
          ],
          'spacer',
          [{ id: 'done', label: 'Done' }],
        ]"
        @select="add"
      >
        <template #icon="{ item }"><template v-if="item.id !== 'done'"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template></template>
      </MkToolbar>
      <MkTabBar
        v-model="tab"
        aria-label="Main"
        :items="[
          { value: 'home', label: 'Home' },
          { value: 'new', label: 'New', badge: 3 },
          { value: 'radio', label: 'Radio' },
          { value: 'off', label: 'Off', disabled: true },
        ]"
        @update:model-value="add"
        @reselect="add(`again:${$event}`)"
      >
        <template #icon><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
        <template #action><button aria-label="Search all" style="background: none; color: inherit" @click="add('search')"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></button></template>
      </MkTabBar>
    </div>
    <MkScrollEdge side="bottom" :size="90" />
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
