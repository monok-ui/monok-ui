<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    caption: string;
    aspectRatio?: string;
    focalX?: number;
    focalY?: number;
  }>(),
  { aspectRatio: '16 / 9', focalX: 0.5, focalY: 0.5 },
);

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5);
const xPct = computed(() => `${Math.round(clamp01(props.focalX) * 100)}%`);
const yPct = computed(() => `${Math.round(clamp01(props.focalY) * 100)}%`);
</script>

<template>
  <article class="mk-focal-card">
    <div class="mk-focal-stage" :style="{ aspectRatio }">
      <span class="mk-focal-dot" :style="{ insetInlineStart: xPct, top: yPct }" aria-hidden="true" />
    </div>
    <div class="mk-focal-copy">
      <h3 class="mk-focal-title">{{ title }}</h3>
      <p class="mk-focal-caption">{{ caption }}</p>
      <span class="mk-focal-pos">{{ xPct }} {{ yPct }}</span>
    </div>
  </article>
</template>
