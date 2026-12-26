<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  remaining: number;
  limit: number;
  resetLabel?: string;
}>();

const safeLimit = computed(() => Math.max(1, Math.floor(props.limit)));
const safeRemaining = computed(() => Math.max(0, Math.min(safeLimit.value, Math.floor(props.remaining))));
const ratio = computed(() => Math.round((safeRemaining.value / safeLimit.value) * 100));
const state = computed(() => (safeRemaining.value === 0 ? 'exhausted' : ratio.value <= 20 ? 'low' : 'ok'));
</script>

<template>
  <div data-community="rate-limit-meter" :data-state="state">
    <div data-part="header">
      <span data-part="quota">{{ safeRemaining }} / {{ safeLimit }} remaining</span>
      <span v-if="props.resetLabel" data-part="reset">{{ props.resetLabel }}</span>
    </div>
    <div role="meter" aria-valuemin="0" :aria-valuemax="safeLimit" :aria-valuenow="safeRemaining" data-part="track">
      <div data-part="fill" :style="{ inlineSize: `${ratio}%` }" />
    </div>
  </div>
</template>
