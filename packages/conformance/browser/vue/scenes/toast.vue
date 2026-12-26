<script setup lang="ts">
import { MkButton, toast } from '@monok-ui/vue';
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
    <MkButton @click="toast.success('Saved', { durationMs: 600 })">Short</MkButton>
    <MkButton @click="archive">With action</MkButton>
    <MkButton @click="upload">Promise</MkButton>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
