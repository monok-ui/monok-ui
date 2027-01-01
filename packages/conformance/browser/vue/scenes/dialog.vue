<script setup lang="ts">
import { Button, Dialog, Input, Select, toast } from '@monok-style/vue';
import { FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div style="height: 1600px">
    <Dialog
      title="Invite a teammate"
      description="They get an email."
      @open-change="(open: boolean, reason?: string) => add(`${open}:${reason ?? ''}`)"
    >
      <template #trigger><Button>Invite</Button></template>
      <Input label="Email" />
      <Select label="Role" :items="FRUIT" />
      <Button variant="surface" @click="toast('Link copied', { durationMs: 0 })">Copy link</Button>
      <template #footer="{ close }"><Button @click="close">Send invite</Button></template>
    </Dialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
