<script setup lang="ts">
import { computed } from 'vue';
import '../react-web/deploy-progress-card.css';

const props = defineProps<{
  service: string;
  stage: string;
  percent: number;
}>();

const clamped = computed(() => Math.min(100, Math.max(0, Math.round(props.percent))));
</script>

<template>
  <article class="mk-deploy-card">
    <div class="mk-deploy-card__head">
      <strong>{{ service }}</strong>
      <span class="mk-deploy-card__pct">{{ clamped }}%</span>
    </div>
    <div class="mk-deploy-card__stage">{{ stage }}</div>
    <div class="mk-deploy-card__track" role="progressbar" :aria-label="service" :aria-valuenow="clamped" :aria-valuemin="0" :aria-valuemax="100">
      <div class="mk-deploy-card__fill" :style="{ inlineSize: `${clamped}%` }" />
    </div>
  </article>
</template>
