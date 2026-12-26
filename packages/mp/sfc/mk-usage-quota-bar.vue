<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label"
    data-scope="usage-quota-bar"
    :data-tone="tone"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-usage-quota-bar__head`">
      <text :class="`mk-${designId}-usage-quota-bar__label`">{{ label }}</text>
      <text :class="`mk-${designId}-usage-quota-bar__value`">{{ usageSummary }}</text>
    </view>

    <view
      :class="`mk-${designId}-usage-quota-bar__track`"
      role="progressbar"
      :aria-valuenow="safeUsed"
      aria-valuemin="0"
      :aria-valuemax="safeLimit"
    >
      <view
        :class="`mk-${designId}-usage-quota-bar__fill`"
        :style="{ inlineSize: `${percent}%`, width: `${percent}%` }"
      />
    </view>

    <view :class="`mk-${designId}-usage-quota-bar__footer`">
      <text :class="`mk-${designId}-usage-quota-bar__meta`">
        {{ percent }}% used<template v-if="resetNote"> · {{ resetNote }}</template>
      </text>
      <view
        v-if="showAction"
        :class="`mk-${designId}-usage-quota-bar__action`"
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

export type MkUsageQuotaTone = 'normal' | 'warning' | 'danger';

export interface MkUsageQuotaBarProps {
  /** Zero-blur usage quota progress bar SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
  warningThreshold?: number;
  dangerThreshold?: number;
  resetNote?: string;
  showAction?: boolean;
  actionLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkUsageQuotaBarProps>(), {
  designId: 'solid',
  unit: '',
  warningThreshold: 75,
  dangerThreshold: 90,
  resetNote: '',
  showAction: false,
  actionLabel: 'Upgrade',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'upgrade'): void;
}>();

const safeUsed = computed(() =>
  Number.isFinite(props.used) && props.used > 0 ? props.used : 0
);

const safeLimit = computed(() =>
  Number.isFinite(props.limit) && props.limit > 0 ? props.limit : 0
);

const percent = computed(() => {
  if (safeLimit.value <= 0) return safeUsed.value > 0 ? 100 : 0;
  return Math.min(100, Math.max(0, Math.round((safeUsed.value / safeLimit.value) * 100)));
});

const tone = computed<MkUsageQuotaTone>(() => {
  if (percent.value >= props.dangerThreshold) return 'danger';
  if (percent.value >= props.warningThreshold) return 'warning';
  return 'normal';
});

const usageSummary = computed(() => {
  const suffix = props.unit ? ` ${props.unit}` : '';
  return `${safeUsed.value} / ${safeLimit.value}${suffix}`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-usage-quota-bar__root`,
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
