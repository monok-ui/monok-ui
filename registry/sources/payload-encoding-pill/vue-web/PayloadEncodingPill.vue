<script setup lang="ts">
import '../react-web/payload-encoding-pill.css';

defineProps<{
  encoding: string;
  savingsPercent?: number;
}>();
</script>

<template>
  <span class="mk-enc-pill" :data-encoding="encoding">
    <code class="mk-enc-pill__name">{{ encoding }}</code>
    <span v-if="typeof savingsPercent === 'number'" class="mk-enc-pill__save">-{{ Math.round(savingsPercent) }}%</span>
  </span>
</template>
