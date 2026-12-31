<script setup lang="ts">
import { MkTabBar } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const params = new URLSearchParams(location.search);
const variants = ['line', 'pill', 'swap', 'expand', 'curve', 'notch', 'bump'] as const;
const items = [
  { value: 'home', label: 'Home' },
  { value: 'search', label: 'Search' },
  { value: 'inbox', label: 'Inbox', badge: 120, badgeLabel: '120 unread' },
  { value: 'me', label: 'Profile', badge: true, badgeLabel: 'Updated' },
];
</script>

<template>
  <div style="display: grid; gap: 20px">
    <MkTabBar
      v-for="variant in variants"
      :key="variant"
      :aria-label="variant"
      :variant="variant"
      :floating="params.has('floating')"
      :items="items"
      :default-value="params.get('at') ?? undefined"
      action-label="Create"
      @update:model-value="add(`${variant}:${$event}`)"
      @reselect="add(`again:${$event}`)"
      @action="add(`${variant}:create`)"
    >
      <template #icon><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
      <template v-if="variant === 'notch' || variant === 'bump' || params.has('beside')" #action><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
    </MkTabBar>
    <output data-testid="log">{{ log }}</output>
    <template v-if="params.has('fixed')">
      <div style="height: 1400px" />
      <MkTabBar aria-label="fixed" variant="notch" fixed minimize-on-scroll :floating="params.has('floating')" :items="items" action-label="Add">
        <template #icon><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
        <template #action><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></template>
      </MkTabBar>
    </template>
  </div>
</template>
