<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, Input } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const email = ref<{ input: HTMLInputElement } | null>(null);
const code = ref('abc');
const fill = () => {
  if (email.value) email.value.input.value = 'set@by.ref';
};
</script>

<template>
  <div>
    <Input
      ref="email"
      name="email"
      type="email"
      label="Email"
      description="Work address"
      clearable
      @blur="add('blur')"
      @input="add(`change:${($event.target as HTMLInputElement).value}`)"
    />
    <Input label="Code" :model-value="code" @update:model-value="code = $event.toUpperCase()" />
    <Input label="Broken" error="Enter a name" />
    <MkButton @click="fill">Set through ref</MkButton>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
