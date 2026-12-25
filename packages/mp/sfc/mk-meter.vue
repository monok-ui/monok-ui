<template>
  <view
    :class="rootClass"
    role="meter"
    :aria-label="label || 'Meter'"
    :aria-valuemin="safeMin"
    :aria-valuemax="safeMax"
    :aria-valuenow="clampedValue"
    :aria-valuetext="resolvedValueText"
    :data-status="status"
  >
    <view v-if="label || showValue" :class="`mk-${designId}-meter__header`">
      <text v-if="label" :class="`mk-${designId}-meter__label`">{{ label }}</text>
      <text v-if="showValue" :class="`mk-${designId}-meter__value`">{{ Math.round(percent) }}%</text>
    </view>
    <view :class="`mk-${designId}-meter__track`" :data-status="status">
      <view
        :class="indicatorClass"
        :data-status="status"
        :style="{ inlineSize: `${percent}%` }"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkMeterStatus = 'optimum' | 'suboptimum' | 'even-less-good';

export interface MkMeterProps {
  /** Semantic gauge meter SFC template with WHATWG optimum/suboptimum/even-less-good zones. */
  designId?: string;
  value?: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
  label?: string;
  valueText?: string;
  showValue?: boolean;
}

const props = withDefaults(defineProps<MkMeterProps>(), {
  designId: 'solid',
  value: 0,
  min: 0,
  max: 1,
  label: '',
  valueText: '',
  showValue: false,
});

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

const safeMin = computed(() => (Number.isFinite(props.min) ? props.min : 0));
const safeMax = computed(() => {
  const raw = Number.isFinite(props.max) ? props.max : 1;
  return Math.max(safeMin.value, raw);
});
const clampedValue = computed(() => {
  const raw = Number.isFinite(props.value) ? props.value : safeMin.value;
  return clamp(raw, safeMin.value, safeMax.value);
});
const safeLow = computed(() =>
  props.low !== undefined && Number.isFinite(props.low)
    ? clamp(props.low, safeMin.value, safeMax.value)
    : safeMin.value
);
const safeHigh = computed(() =>
  props.high !== undefined && Number.isFinite(props.high)
    ? clamp(props.high, safeLow.value, safeMax.value)
    : safeMax.value
);
const safeOptimum = computed(() =>
  props.optimum !== undefined && Number.isFinite(props.optimum)
    ? clamp(props.optimum, safeMin.value, safeMax.value)
    : (safeMin.value + safeMax.value) / 2
);

const percent = computed(() => {
  if (safeMax.value === safeMin.value) return 0;
  return Number((((clampedValue.value - safeMin.value) / (safeMax.value - safeMin.value)) * 100).toFixed(2));
});

const status = computed<MkMeterStatus>(() => {
  const v = clampedValue.value;
  const lo = safeLow.value;
  const hi = safeHigh.value;
  const opt = safeOptimum.value;
  if (opt < lo) {
    if (v < lo) return 'optimum';
    if (v <= hi) return 'suboptimum';
    return 'even-less-good';
  }
  if (opt > hi) {
    if (v > hi) return 'optimum';
    if (v >= lo) return 'suboptimum';
    return 'even-less-good';
  }
  return v >= lo && v <= hi ? 'optimum' : 'suboptimum';
});

const resolvedValueText = computed(() => {
  if (props.valueText) return props.valueText;
  const label =
    status.value === 'optimum'
      ? 'optimal'
      : status.value === 'suboptimum'
        ? 'suboptimal'
        : 'critical';
  return `${Math.round(percent.value)}% (${label})`;
});

const rootClass = computed(() =>
  [`mk-${props.designId}-meter__root`, `mk-status-${status.value}`].join(' ')
);

const indicatorClass = computed(() =>
  [`mk-${props.designId}-meter__indicator`, `mk-status-${status.value}`].join(' ')
);
</script>
