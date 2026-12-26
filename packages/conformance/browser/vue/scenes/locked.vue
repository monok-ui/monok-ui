<script setup lang="ts">
import { MkDialog, MkInput } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <MkDialog open title="Unsaved changes" @open-change="(_open: boolean, reason?: string) => add(reason ?? '')">
      <MkInput label="Name" />
    </MkDialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
