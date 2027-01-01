<script setup lang="ts">
import { Button, CommandPalette, Input } from '@monok-style/vue';
import { COMMANDS, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <CommandPalette :items="COMMANDS" hotkey="Mod+K" @select="add($event.id)">
      <template #trigger><Button>Find a command</Button></template>
    </CommandPalette>
    <Input label="Title" />
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
