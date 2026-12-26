<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkInput } from '@monok-ui/vue';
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
    <MkInput
      ref="email"
      name="email"
      type="email"
      label="Email"
      description="Work address"
      clearable
      @blur="add('blur')"
      @input="add(`change:${($event.target as HTMLInputElement).value}`)"
    />
    <MkInput label="Code" :model-value="code" @update:model-value="code = $event.toUpperCase()" />
    <MkInput label="Broken" error="Enter a name" />
    <MkButton @click="fill">Set through ref</MkButton>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
