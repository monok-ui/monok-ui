<script setup lang="ts">
import { MkCombobox } from '@monok-ui/vue';
import { FRUIT, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <MkCombobox label="Fruit" :items="FRUIT" @change="add($event || 'empty')" />
    <button type="button">After</button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
