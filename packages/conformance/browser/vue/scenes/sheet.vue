<script setup lang="ts">
import { MkButton, MkDialog, MkInput, MkSheet } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const sides = ['start', 'end', 'top', 'bottom'] as const;
</script>

<template>
  <div style="height: 1600px">
    <MkSheet
      v-for="side in sides"
      :key="side"
      :side="side"
      :title="`Filters ${side}`"
      description="Narrow the list."
      @open-change="(open: boolean, reason?: string) => add(`${open}:${reason ?? ''}`)"
    >
      <template #trigger><MkButton>Open {{ side }}</MkButton></template>
      <MkInput label="Name" />
      <div v-if="side === 'end'" style="height: 1200px">Long content</div>
      <template #footer="{ close }"><MkButton @click="close">Apply</MkButton></template>
    </MkSheet>
    <MkSheet
      side="bottom"
      title="Places"
      :detents="[0.4, 0.8]"
      @update:detent="add(`detent:${$event}`)"
      @update:open="add(`places:${$event}`)"
    >
      <template #trigger><MkButton>Open places</MkButton></template>
      Nearby
    </MkSheet>
    <MkDialog size="full" title="Whole screen">
      <template #trigger><MkButton>Open full</MkButton></template>
    </MkDialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
