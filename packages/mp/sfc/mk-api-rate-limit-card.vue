<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="endpoint"
    data-scope="api-rate-limit-card"
    :data-tone="tone"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-api-rate-limit-card__head`">
      <text :class="`mk-${designId}-api-rate-limit-card__endpoint`">{{ endpoint }}</text>
      <text v-if="windowLabel" :class="`mk-${designId}-api-rate-limit-card__window`">
        {{ windowLabel }}
      </text>
    </view>

    <view :class="`mk-${designId}-api-rate-limit-card__stats`">
      <text :class="`mk-${designId}-api-rate-limit-card__remaining`">
        {{ safeRemaining }} / {{ safeLimit }} remaining
      </text>
      <text v-if="resetIn" :class="`mk-${designId}-api-rate-limit-card__reset`">
        Resets in {{ resetIn }}
      </text>
    </view>

    <view
      :class="`mk-${designId}-api-rate-limit-card__track`"
      role="progressbar"
      :aria-valuenow="usedCount"
      aria-valuemin="0"
      :aria-valuemax="safeLimit"
    >
      <view
        :class="`mk-${designId}-api-rate-limit-card__fill`"
        :style="{ inlineSize: `${usedPercent}%` }"
      />
    </view>

    <view v-if="actionLabel" :class="`mk-${designId}-api-rate-limit-card__footer`">
      <view
        :class="`mk-${designId}-api-rate-limit-card__action`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleUpgrade"
      >
        <text>{{ actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkRateLimitTone = 'normal' | 'warning' | 'danger';

export interface MkApiRateLimitCardProps {
  /** Zero-blur API rate-limit status card SFC template for uni-app easycom. */
  designId?: string;
  endpoint: string;
  remaining: number;
  limit: number;
  windowLabel?: string;
  resetIn?: string;
  warningThreshold?: number;
  dangerThreshold?: number;
  actionLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkApiRateLimitCardProps>(), {
  designId: 'solid',
  windowLabel: '1 min',
  resetIn: '',
  warningThreshold: 75,
  dangerThreshold: 90,
  actionLabel: '',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'upgrade'): void;
}>();

const safeLimit = computed(() =>
  Number.isFinite(props.limit) && props.limit > 0 ? Math.floor(props.limit) : 0
);

const safeRemaining = computed(() => {
  if (!Number.isFinite(props.remaining)) return 0;
  const raw = Math.max(0, Math.floor(props.remaining));
  return safeLimit.value > 0 ? Math.min(safeLimit.value, raw) : raw;
});

const usedCount = computed(() => Math.max(0, safeLimit.value - safeRemaining.value));

const usedPercent = computed(() => {
  if (safeLimit.value <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((usedCount.value / safeLimit.value) * 100)));
});

const tone = computed<MkRateLimitTone>(() => {
  if (usedPercent.value >= props.dangerThreshold) return 'danger';
  if (usedPercent.value >= props.warningThreshold) return 'warning';
  return 'normal';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-api-rate-limit-card__root`,
    `mk-tone-${tone.value}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleUpgrade() {
  if (props.disabled) return;
  emit('upgrade');
}
</script>
