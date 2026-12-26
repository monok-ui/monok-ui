<script setup lang="ts">
import { MkButton, MkInput, MkSheet } from '@monok-ui/vue';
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
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
