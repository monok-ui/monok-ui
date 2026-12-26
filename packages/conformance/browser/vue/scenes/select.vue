<script setup lang="ts">
import { MkButton, MkSelect } from '@monok-ui/vue';
import { formText, FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <MkSelect name="fruit" label="Fruit" :items="FRUIT" @change="add" />
    <button type="button">After</button>
    <MkButton type="submit">Submit</MkButton>
    <MkButton type="reset">Reset</MkButton>
    <output data-testid="log">{{ log }}</output>
    <div data-testid="clip" style="height: 60px; overflow: auto; margin-top: 20px">
      <MkSelect aria-label="Clipped" :items="FRUIT" />
    </div>
    <div style="position: absolute; bottom: 8px">
      <MkSelect aria-label="At the bottom" :items="FRUIT" />
    </div>
  </form>
</template>
