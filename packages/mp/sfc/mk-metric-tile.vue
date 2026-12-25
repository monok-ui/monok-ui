<template>
  <view :class="rootClass" :data-trend="trend">
    <view :class="`mk-${designId}-metric-tile__header`">
      <text :class="`mk-${designId}-metric-tile__label`">{{ label }}</text>
      <text
        v-if="delta"
        :class="deltaClass"
        :data-trend="trend"
        :aria-label="deltaAriaLabel"
      >
        {{ trendGlyph }} {{ delta }}
      </text>
    </view>
    <text :class="`mk-${designId}-metric-tile__value`">{{ value }}</text>
    <text v-if="footnote" :class="`mk-${designId}-metric-tile__footnote`">{{ footnote }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkMetricTrend = 'up' | 'down' | 'flat';

export interface MkMetricTileProps {
  /** KPI summary MetricTile SFC template (tabular numerals, zero chart engine) for uni-app easycom. */
  designId?: string;
  label: string;
  value: string | number;
  delta?: string;
  trend?: MkMetricTrend;
  footnote?: string;
}

const props = withDefaults(defineProps<MkMetricTileProps>(), {
  designId: 'solid',
  delta: '',
  trend: 'flat',
  footnote: '',
});

const rootClass = computed(() =>
  [`mk-${props.designId}-metric-tile__root`, `mk-trend-${props.trend}`].join(' ')
);

const deltaClass = computed(() =>
  [`mk-${props.designId}-metric-tile__delta`, `mk-trend-${props.trend}`].join(' ')
);

const trendGlyph = computed(() =>
  props.trend === 'up' ? '↑' : props.trend === 'down' ? '↓' : '•'
);

const deltaAriaLabel = computed(() => {
  const prefix =
    props.trend === 'up'
      ? 'Trending up'
      : props.trend === 'down'
        ? 'Trending down'
        : 'No change';
  return props.delta ? `${prefix}: ${props.delta}` : prefix;
});
</script>
