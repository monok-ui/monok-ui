<script setup lang="ts">
import { MkButton, MkDialog, MkInput, MkSelect, toast } from '@monok-ui/vue';
import { FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div style="height: 1600px">
    <MkDialog
      title="Invite a teammate"
      description="They get an email."
      @open-change="(open: boolean, reason?: string) => add(`${open}:${reason ?? ''}`)"
    >
      <template #trigger><MkButton>Invite</MkButton></template>
      <MkInput label="Email" />
      <MkSelect label="Role" :items="FRUIT" />
      <MkButton variant="surface" @click="toast('Link copied', { durationMs: 0 })">Copy link</MkButton>
      <template #footer="{ close }"><MkButton @click="close">Send invite</MkButton></template>
    </MkDialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
