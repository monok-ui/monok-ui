<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  endpoint: string;
  used: number;
  limit: number;
  resetLabel: string;
  burstCap?: number;
}>();

const pct = computed(() => {
  const safeLimit = Number.isFinite(props.limit) && props.limit > 0 ? props.limit : 1;
  const safeUsed = Number.isFinite(props.used) && props.used > 0 ? props.used : 0;
  return Math.min(100, Math.round((safeUsed / safeLimit) * 100));
});
</script>

<template>
  <article class="mk-cm-rl">
    <header class="mk-cm-rl-head">
      <code class="mk-cm-rl-endpoint">{{ endpoint }}</code>
      <span v-if="burstCap !== undefined" class="mk-cm-rl-burst">Burst {{ burstCap }}/s</span>
    </header>
    <div class="mk-cm-rl-nums">
      <span>{{ used.toLocaleString() }} / {{ limit.toLocaleString() }} ({{ pct }}%)</span>
      <span class="mk-cm-rl-reset">Resets {{ resetLabel }}</span>
    </div>
    <div role="progressbar" :aria-label="endpoint" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="pct" class="mk-cm-rl-track">
      <div class="mk-cm-rl-fill" :style="{ '--mk-rl-pct': `${pct}%` }" />
    </div>
  </article>
</template>
