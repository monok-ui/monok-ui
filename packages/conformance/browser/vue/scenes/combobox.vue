<script setup lang="ts">
import { Combobox } from '@monok-style/vue';
import { FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <Combobox label="Fruit" :items="FRUIT" @change="add($event || 'empty')" />
    <button type="button">After</button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
