<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkEditMenu, MkFab, MkListIndex, MkTip } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const fabOpen = ref(false);
const tipOpen = ref(false);
const activeLetter = ref('A');
const letters = Array.from({ length: 26 }, (_, i) => {
  const ch = String.fromCharCode(65 + i);
  return { id: ch, label: ch };
});
const fabItems = [
  { id: 'photo', label: 'Photo', onSelect: () => add('fab:photo') },
  { id: 'note', label: 'Note', onSelect: () => add('fab:note') },
  { id: 'file', label: 'File', onSelect: () => add('fab:file') },
];
const editItems = [
  { id: 'cut', label: 'Cut', onSelect: () => add('edit:cut') },
  { id: 'copy', label: 'Copy', onSelect: () => add('edit:copy') },
  { id: 'paste', label: 'Paste', onSelect: () => add('edit:paste') },
  { id: 'highlight', label: 'Highlight', onSelect: () => add('edit:highlight') },
  { id: 'translate', label: 'Translate', onSelect: () => add('edit:translate') },
  { id: 'delete', label: 'Delete', destructive: true, onSelect: () => add('edit:delete') },
];
const tipActions = [{ id: 'got-it', label: 'Got it', onSelect: () => { tipOpen.value = false; add('tip:got-it'); } }];
const inlineActions = [
  { id: 'settings', label: 'Settings', onSelect: () => add('tip:settings') },
  { id: 'done', label: 'Done', onSelect: () => add('tip:done') },
];
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px; padding-bottom: 110px">
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
      <MkFab label="Compose" @press="add('fab:compose')" />
      <MkFab label="New note" extended @press="add('fab:extended')" />
      <MkFab
        v-model:open="fabOpen"
        label="Quick actions"
        position="bottom-end"
        :items="fabItems"
        @update:open="add(`fabOpen:${$event}`)"
      >
        <template #item-icon>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
          </svg>
        </template>
      </MkFab>
      <MkButton variant="surface" @click="fabOpen = !fabOpen">Toggle FAB</MkButton>
      <MkButton variant="surface" @click="add('page:clicked')">Page button</MkButton>
    </div>

    <div style="display: flex; gap: 16px; align-items: center">
      <MkTip
        v-model:open="tipOpen"
        side="bottom"
        title="Floating tip"
        description="Points at the button above without blocking the page."
        :actions="tipActions"
        @update:open="add(`tipOpen:${$event}`)"
      >
        <template #target><MkButton variant="surface">Show tip</MkButton></template>
        <template #icon>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="16" cy="16" r="12" />
            <path d="M16 14v8M16 10h.01" />
          </svg>
        </template>
      </MkTip>
    </div>

    <MkTip
      inline
      title="Sync enabled"
      description="Your notes stay up to date across every device."
      :actions="inlineActions"
    >
      <template #icon>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="16" cy="16" r="12" />
          <path d="M16 14v8M16 10h.01" />
        </svg>
      </template>
    </MkTip>

    <div data-testid="edit-scroller" tabindex="0" role="region" aria-label="Document" style="max-height: 160px; overflow: auto; padding: 12px; border-radius: 16px; border: 1px solid rgba(128,128,128,0.25)">
      <MkEditMenu :items="editItems">
        <p data-testid="selectable-text" style="margin: 64px 0; line-height: 1.6">
          Select part of this sentence to show the edit menu bar above the text.
        </p>
        <p style="margin: 0 0 120px">Extra scrollable content below.</p>
      </MkEditMenu>
    </div>

    <div style="display: flex; gap: 32px; align-items: flex-start; padding-inline-start: 48px">
      <div>
        <p style="margin: 0 0 8px">Selected: <strong data-testid="index-value">{{ activeLetter }}</strong></p>
        <div style="display: flex; gap: 40px; align-items: flex-start">
          <MkListIndex
            aria-label="Contacts index"
            :items="letters"
            :active-id="activeLetter"
            style="height: 380px"
            @select="activeLetter = $event; add(`idx:${$event}`)"
          />
          <MkListIndex
            aria-label="Compact index"
            :items="letters"
            style="height: 200px"
            @select="add(`cidx:${$event}`)"
          />
        </div>
      </div>
    </div>

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
