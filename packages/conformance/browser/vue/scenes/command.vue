<script setup lang="ts">
import { MkButton, MkCommandPalette, MkInput } from '@monok-ui/vue';
import { COMMANDS, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <MkCommandPalette :items="COMMANDS" hotkey="Mod+K" @select="add($event.id)">
      <template #trigger><MkButton>Find a command</MkButton></template>
    </MkCommandPalette>
    <MkInput label="Title" />
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
