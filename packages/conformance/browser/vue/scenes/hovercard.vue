<script setup lang="ts">
import { HoverCard } from '@monok-style/vue';
</script>

<template>
  <div style="padding: 40px">
    <HoverCard :open-delay-ms="100" :close-delay-ms="150">
      <template #trigger><a href="#ada" style="color: inherit">Ada Lovelace</a></template>
      Wrote the first program. <a href="#more">Read more</a>
    </HoverCard>
    <button type="button">After</button>
  </div>
</template>
