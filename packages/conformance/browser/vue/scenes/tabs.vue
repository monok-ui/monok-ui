<script setup lang="ts">
import { Tabs } from '@monok-style/vue';
</script>

<template>
  <div>
    <Tabs
      label="Account"
      :items="[
        { value: 'one', label: 'One', content: 'First panel' },
        { value: 'two', label: 'Two', content: 'Second panel', disabled: true },
        { value: 'three', label: 'Three', content: 'Third panel' },
      ]"
    />
    <Tabs
      label="Manual"
      activation-mode="manual"
      :items="[
        { value: 'a', label: 'A', content: 'Panel A' },
        { value: 'b', label: 'B', content: 'Panel B' },
      ]"
    />
  </div>
</template>
