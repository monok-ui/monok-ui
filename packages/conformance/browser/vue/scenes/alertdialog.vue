<script setup lang="ts">
import { MkAlertDialog, MkButton } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
let fails = true;
const remove = () =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => {
      if (fails) reject(new Error('offline'));
      else resolve();
      fails = false;
    }, 300)
  );
</script>

<template>
  <div>
    <MkAlertDialog
      title="Delete this project?"
      description="Its files are removed for good."
      confirm-label="Delete"
      destructive
      :action="remove"
      :on-error="(error) => add((error as Error).message)"
      @open-change="(open: boolean, reason?: string) => add(`${open}:${reason ?? ''}`)"
    >
      <template #trigger><MkButton>Delete project</MkButton></template>
    </MkAlertDialog>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
