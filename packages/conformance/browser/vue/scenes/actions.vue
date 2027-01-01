<script setup lang="ts">
import { ref } from 'vue';
import {
  MkActionSheet, Button, Chip, SwipeActions, type SwipeActionsOpen } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const designSelected = ref(true);
const filterSelected = ref(false);
const row2Open = ref<SwipeActionsOpen>(null);

const sheetItems = [
  { id: 'share', label: 'Share' },
  { id: 'disabled', label: 'Unavailable', disabled: true },
  { id: 'delete', label: 'Delete photo', destructive: true },
];
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px">
    <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
      <Chip>Static</Chip>
      <Chip
        :selected="designSelected"
        :on-selected-change="(next: boolean) => { designSelected = next; add(`design:${next}`); }"
      >
        Design
      </Chip>
      <Chip
        :selected="filterSelected"
        :on-selected-change="(next: boolean) => { filterSelected = next; add(`filter:${next}`); }"
        :on-remove="() => add('remove:Filter')"
      >
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <circle cx="8" cy="8" r="5" />
          </svg>
        </template>
        Filter
      </Chip>
      <Chip :on-remove="() => add('remove:Removable')">Removable</Chip>
      <Chip
        disabled
        :on-selected-change="() => add('never')"
        :on-remove="() => add('never')"
      >
        Disabled
      </Chip>
    </div>

    <div role="list" style="display: flex; flex-direction: column; border-radius: 16px; overflow: hidden">
      <div role="listitem">
        <SwipeActions
          data-testid="swipe-row-1"
          :leading="[{ id: 'pin', label: 'Pin', onAction: () => add('action:pin') }]"
          :trailing="[
            { id: 'archive', label: 'Archive', onAction: () => add('action:archive') },
            { id: 'delete', label: 'Delete', destructive: true, onAction: () => add('action:delete') },
          ]"
          @open-change="add(`row1:${$event ?? 'closed'}`)"
        >
          <div style="padding: 18px 16px">First swipe row</div>
        </SwipeActions>
      </div>
      <div role="listitem">
        <SwipeActions
          data-testid="swipe-row-2"
          :open="row2Open"
          :leading="[{ id: 'read', label: 'Read', onAction: () => add('action:read') }]"
          :trailing="[{ id: 'mute', label: 'Mute', onAction: () => add('action:mute') }]"
          @open-change="(next: SwipeActionsOpen) => { row2Open = next; add(`row2:${next ?? 'closed'}`); }"
        >
          <div style="padding: 18px 16px">Second swipe row</div>
        </SwipeActions>
      </div>
    </div>

    <MkActionSheet
      title="Photo options"
      description="Choose what to do with this photo."
      :items="sheetItems"
      @select="add(`sheet:${$event}`)"
      @open-change="(open: boolean, reason?: string) => add(`sheetOpen:${open}:${reason ?? ''}`)"
    >
      <template #trigger>
        <Button>Open choices</Button>
      </template>
    </MkActionSheet>

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
