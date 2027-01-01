<script setup lang="ts">
import { Button, Dialog, Input, Sheet } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const sides = ['start', 'end', 'top', 'bottom'] as const;
</script>

<template>
  <div style="height: 1600px">
    <Sheet
      v-for="side in sides"
      :key="side"
      :side="side"
      :title="`Filters ${side}`"
      description="Narrow the list."
      @open-change="(open: boolean, reason?: string) => add(`${open}:${reason ?? ''}`)"
    >
      <template #trigger><Button>Open {{ side }}</Button></template>
      <Input label="Name" />
      <div v-if="side === 'end'" style="height: 1200px">Long content</div>
      <template #footer="{ close }"><Button @click="close">Apply</Button></template>
    </Sheet>
    <Sheet
      side="bottom"
      title="Places"
      :detents="[0.4, 0.8]"
      @update:detent="add(`detent:${$event}`)"
      @update:open="add(`places:${$event}`)"
    >
      <template #trigger><Button>Open places</Button></template>
      Nearby
    </Sheet>
    <Dialog size="full" title="Whole screen">
      <template #trigger><Button>Open full</Button></template>
    </Dialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
