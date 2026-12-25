<script setup lang="ts">
export type MetricTrend = 'up' | 'down' | 'flat';

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    delta?: string;
    trend?: MetricTrend;
    footnote?: string;
  }>(),
  {
    delta: '',
    trend: 'flat',
    footnote: '',
  }
);
</script>

<template>
  <article class="mk-community-metric" data-scope="metric-tile" :data-trend="props.trend">
    <div class="mk-community-metric__top">
      <span class="mk-community-metric__label">{{ props.label }}</span>
      <span v-if="props.delta" class="mk-community-metric__delta" :data-trend="props.trend">
        <span aria-hidden="true">{{ props.trend === 'up' ? '↑ ' : props.trend === 'down' ? '↓ ' : '• ' }}</span>
        {{ props.delta }}
      </span>
    </div>
    <div class="mk-community-metric__value">{{ props.value }}</div>
    <p v-if="props.footnote" class="mk-community-metric__note">{{ props.footnote }}</p>
  </article>
</template>
