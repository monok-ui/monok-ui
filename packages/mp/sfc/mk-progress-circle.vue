<template>
  <view
    :class="rootClass"
    :style="rootStyle"
    role="progressbar"
    data-scope="progress-circle"
    :data-indeterminate="String(isIndeterminate)"
    :aria-label="label || 'Progress'"
    :aria-valuemin="bounds.min"
    :aria-valuemax="bounds.max"
    :aria-valuenow="isIndeterminate ? undefined : clampedValue"
    :aria-valuetext="isIndeterminate ? 'Loading' : `${percent}%`"
  >
    <view :class="`mk-${designId}-progress-circle__ring`" :style="ringStyle" />
    <view :class="`mk-${designId}-progress-circle__inner`">
      <text v-if="showLabel && !isIndeterminate" :class="`mk-${designId}-progress-circle__label`">
        {{ Math.round(percent) }}%
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkProgressCircleTone = 'accent' | 'success' | 'warning' | 'danger';

export interface MkProgressCircleProps {
  /** Circular determinate/indeterminate progress indicator SFC template for uni-app easycom. */
  designId?: string;
  percentValue?: number | null;
  min?: number;
  max?: number;
  sizePx?: number;
  strokeWidthPx?: number;
  tone?: MkProgressCircleTone;
  showLabel?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkProgressCircleProps>(), {
  designId: 'solid',
  percentValue: null,
  min: 0,
  max: 100,
  sizePx: 48,
  strokeWidthPx: 4,
  tone: 'accent',
  showLabel: true,
  label: '',
});

const bounds = computed(() => {
  const rawMin = Number.isFinite(props.min) ? props.min : 0;
  const rawMax = Number.isFinite(props.max) ? props.max : 100;
  return {
    min: Math.min(rawMin, rawMax),
    max: Math.max(rawMin, rawMax),
  };
});

const isIndeterminate = computed(
  () => props.percentValue === null || props.percentValue === undefined || !Number.isFinite(props.percentValue)
);

const clampedValue = computed(() => {
  if (isIndeterminate.value) return bounds.value.min;
  return Math.max(bounds.value.min, Math.min(bounds.value.max, props.percentValue as number));
});

const percent = computed(() => {
  if (isIndeterminate.value) return 25;
  const span = bounds.value.max - bounds.value.min;
  if (span <= 0) return 100;
  return Math.round(((clampedValue.value - bounds.value.min) / span) * 1000) / 10;
});

const safeSize = computed(() => (Number.isFinite(props.sizePx) ? Math.max(20, props.sizePx) : 48));
const safeStroke = computed(() =>
  Number.isFinite(props.strokeWidthPx) ? Math.max(2, Math.min(safeSize.value / 2, props.strokeWidthPx)) : 4
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-progress-circle__root`,
    `mk-tone-${props.tone}`,
    isIndeterminate.value ? 'mk-state-indeterminate' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const rootStyle = computed(() => ({
  inlineSize: `${safeSize.value}px`,
  blockSize: `${safeSize.value}px`,
  padding: `${safeStroke.value}px`,
}));

const ringStyle = computed(() => ({
  '--mk-progress-percent': `${percent.value}%`,
}));
</script>
