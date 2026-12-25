<template>
  <view
    :class="rootClass"
    role="progressbar"
    :aria-label="label || 'Progress'"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="indeterminate ? undefined : clampedPercent"
    :aria-valuetext="indeterminate ? 'Loading' : `${clampedPercent}%`"
  >
    <view :class="`mk-${designId}-progress__track`">
      <view :class="barClass" :style="barStyle" />
    </view>
    <text v-if="showLabel && !indeterminate" :class="`mk-${designId}-progress__label`">
      {{ clampedPercent }}%
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkProgressTone = 'accent' | 'success' | 'warning' | 'danger';
export type MkProgressSize = 'sm' | 'md' | 'lg';

export interface MkProgressProps {
  /** Linear progress bar SFC template with determinate & indeterminate modes for uni-app easycom. */
  designId?: string;
  percent?: number;
  indeterminate?: boolean;
  showLabel?: boolean;
  tone?: MkProgressTone;
  size?: MkProgressSize;
  label?: string;
}

const props = withDefaults(defineProps<MkProgressProps>(), {
  designId: 'solid',
  percent: 0,
  indeterminate: false,
  showLabel: false,
  tone: 'accent',
  size: 'md',
  label: '',
});

const clampedPercent = computed(() => {
  if (!Number.isFinite(props.percent)) return 0;
  return Math.max(0, Math.min(100, Math.round(props.percent)));
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-progress__root`,
    `mk-size-${props.size}`,
    `mk-tone-${props.tone}`,
    props.indeterminate ? 'mk-state-indeterminate' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const barClass = computed(() =>
  [
    `mk-${props.designId}-progress__bar`,
    props.indeterminate ? 'mk-bar-indeterminate' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const barStyle = computed(() =>
  props.indeterminate ? undefined : { width: `${clampedPercent.value}%` }
);
</script>
