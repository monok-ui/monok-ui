<template>
  <view
    :class="rootClass"
    role="meter"
    :aria-label="label || undefined"
    :aria-valuemin="safeMin"
    :aria-valuemax="safeMax"
    :aria-valuenow="result.value"
    data-scope="quota-ratio"
    :data-status="status"
    :data-percent="result.percent"
  >
    <view :class="`mk-${designId}-quota-ratio__track`" data-part="track" :data-status="status">
      <view
        :class="`mk-${designId}-quota-ratio__fill`"
        data-part="fill"
        :data-status="status"
        :style="{ inlineSize: `${result.percent}%` }"
      />
    </view>
    <text :class="`mk-${designId}-quota-ratio__value`" data-part="value">
      {{ result.percent }}%
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { clampMpRatio, computeMpMeterStatus } from '@monok-ui/mp/ratio-clamp';

export interface MkQuotaRatioProps {
  /** Zero-blur finite-safe quota ratio meter SFC template for uni-app easycom. */
  designId?: string;
  value: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
  label?: string;
}

const props = withDefaults(defineProps<MkQuotaRatioProps>(), {
  designId: 'solid',
  min: 0,
  max: 100,
  label: '',
});

const safeMin = computed(() => (Number.isFinite(props.min) ? props.min : 0));

const safeMax = computed(() => {
  const rawMax = Number.isFinite(props.max) ? props.max : 100;
  return rawMax > safeMin.value ? rawMax : safeMin.value + 1;
});

const result = computed(() =>
  clampMpRatio({
    value: props.value,
    min: safeMin.value,
    max: safeMax.value,
  })
);

const status = computed(() =>
  computeMpMeterStatus({
    value: props.value,
    min: safeMin.value,
    max: safeMax.value,
    low: props.low,
    high: props.high,
    optimum: props.optimum,
  })
);

const rootClass = computed(() =>
  [`mk-${props.designId}-quota-ratio__root`, `mk-status-${status.value}`].join(' ')
);
</script>
