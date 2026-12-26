<template>
  <view
    :class="rootClass"
    role="meter"
    :aria-label="label"
    :aria-valuemin="0"
    :aria-valuemax="safeLimit"
    :aria-valuenow="safeUsed"
    data-scope="rate-limit-meter"
    :data-status="ratioInfo.status"
    :data-percent="percent"
  >
    <view :class="`mk-${designId}-rate-limit-meter__header`" data-part="header">
      <text :class="`mk-${designId}-rate-limit-meter__label`" data-part="label">{{ label }}</text>
      <text :class="`mk-${designId}-rate-limit-meter__counts`" data-part="counts">
        {{ safeRemaining }} / {{ safeLimit }} left
      </text>
    </view>
    <view :class="`mk-${designId}-rate-limit-meter__track`" data-part="track">
      <view
        :class="`mk-${designId}-rate-limit-meter__fill`"
        data-part="fill"
        :style="{ width: `${percent}%` }"
      />
    </view>
    <text
      v-if="resetLabel"
      :class="`mk-${designId}-rate-limit-meter__reset`"
      data-part="reset"
    >
      {{ resetLabel }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { clampMpRatio, computeMpMeterStatus } from '@monok-ui/mp/ratio-clamp';

export interface MkRateLimitMeterProps {
  /** Zero-blur HTTP API rate-limit meter SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  limit: number;
  remaining: number;
  resetLabel?: string;
}

const props = withDefaults(defineProps<MkRateLimitMeterProps>(), {
  designId: 'solid',
  label: 'API Rate Limit',
  resetLabel: '',
});

const safeLimit = computed(() =>
  Number.isFinite(props.limit) && props.limit > 0 ? Math.floor(props.limit) : 1
);

const safeRemaining = computed(() => {
  if (!Number.isFinite(props.remaining)) return 0;
  return Math.max(0, Math.min(safeLimit.value, Math.floor(props.remaining)));
});

const safeUsed = computed(() => Math.max(0, safeLimit.value - safeRemaining.value));

const ratioInfo = computed(() => {
  const ratio = clampMpRatio({
    value: safeUsed.value,
    min: 0,
    max: safeLimit.value,
  });
  const status = computeMpMeterStatus({
    value: safeUsed.value,
    min: 0,
    max: safeLimit.value,
    low: safeLimit.value * 0.7,
    high: safeLimit.value * 0.9,
    optimum: 0,
  });
  return { ratio: ratio.ratio, status };
});

const percent = computed(() => Math.round(ratioInfo.value.ratio * 100));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-rate-limit-meter__root`,
    `mk-status-${ratioInfo.value.status}`,
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
