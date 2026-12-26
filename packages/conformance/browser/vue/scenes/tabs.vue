<script setup lang="ts">
import { MkTabs } from '@monok-ui/vue';
</script>

<template>
  <div>
    <MkTabs
      label="Account"
      :items="[
        { value: 'one', label: 'One', content: 'First panel' },
        { value: 'two', label: 'Two', content: 'Second panel', disabled: true },
        { value: 'three', label: 'Three', content: 'Third panel' },
      ]"
    />
    <MkTabs
      label="Manual"
      activation-mode="manual"
      :items="[
        { value: 'a', label: 'A', content: 'Panel A' },
        { value: 'b', label: 'B', content: 'Panel B' },
      ]"
    />
  </div>
</template>
