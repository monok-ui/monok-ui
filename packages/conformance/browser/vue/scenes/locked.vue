<script setup lang="ts">
import { Dialog, Input } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <Dialog open title="Unsaved changes" @open-change="(_open: boolean, reason?: string) => add(reason ?? '')">
      <Input label="Name" />
    </Dialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
