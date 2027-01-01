<script setup lang="ts">
import { ref } from 'vue';
import { MkButton } from '@monok-style/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const send = ref<{ $el: HTMLElement } | null>(null);
const save = () => new Promise<void>((done) => setTimeout(done, 400));
</script>

<template>
  <form @submit.prevent="add('submit')">
    <MkButton ref="send" type="submit" aria-label="Send form" @click="add('click')">Send</MkButton>
    <MkButton variant="surface" :action="save" done-label="Saved">Save</MkButton>
    <MkButton variant="ghost" @click="add(send?.$el.tagName ?? 'none')">Read ref</MkButton>
    <MkButton disabled @press="add('never')">Off</MkButton>
    <output data-testid="log">{{ log }}</output>
  </form>
</template>
