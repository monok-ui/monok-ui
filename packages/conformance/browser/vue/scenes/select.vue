<script setup lang="ts">
import { Button, Select } from '@monok-style/vue';
import { formText, FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <Select name="fruit" label="Fruit" :items="FRUIT" @change="add" />
    <button type="button">After</button>
    <Button type="submit">Submit</Button>
    <Button type="reset">Reset</Button>
    <output data-testid="log">{{ log }}</output>
    <div data-testid="clip" style="height: 60px; overflow: auto; margin-top: 20px">
      <Select aria-label="Clipped" :items="FRUIT" />
    </div>
    <div style="position: absolute; bottom: 8px">
      <Select aria-label="At the bottom" :items="FRUIT" />
    </div>
  </form>
</template>
