<script setup lang="ts">
import { Button, toast } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const archive = () =>
  toast('Archived', { durationMs: 0, action: { label: 'Undo', onClick: () => add('undo') } });
const upload = () => {
  const work = new Promise((_, fail) => setTimeout(() => fail(new Error('no')), 200));
  toast
    .promise(work, { loading: 'Uploading', success: 'Uploaded', error: 'Upload failed' })
    .catch(() => add('rejected'));
};
</script>

<template>
  <div>
    <Button @click="toast.success('Saved', { durationMs: 600 })">Short</Button>
    <Button @click="archive">With action</Button>
    <Button @click="upload">Promise</Button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
