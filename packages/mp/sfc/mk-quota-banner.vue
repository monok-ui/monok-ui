<template>
  <view
    :class="rootClass"
    :role="tone === 'danger' ? 'alert' : 'status'"
    data-scope="quota-banner"
    :data-tone="tone"
  >
    <view :class="`mk-${designId}-quota-banner__meta`">
      <text :class="`mk-${designId}-quota-banner__title`">{{ planName }} quota</text>
      <text :class="`mk-${designId}-quota-banner__usage`">{{ usageLabel }}</text>
      <view
        v-if="clampedPercent !== null"
        :class="`mk-${designId}-quota-banner__track`"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="String(clampedPercent)"
      >
        <view
          :class="`mk-${designId}-quota-banner__fill`"
          :style="{ width: `${clampedPercent}%` }"
        />
      </view>
    </view>

    <view :class="`mk-${designId}-quota-banner__actions`">
      <view
        :class="`mk-${designId}-quota-banner__upgrade`"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('upgrade')"
      >
        <text>{{ upgradeLabel }}</text>
      </view>
      <view
        v-if="dismissible"
        :class="`mk-${designId}-quota-banner__dismiss`"
        role="button"
        :aria-label="dismissLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('dismiss')"
      >
        <text>{{ dismissLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkQuotaBannerTone = 'info' | 'warning' | 'danger';

export interface MkQuotaBannerProps {
  /** Zero-blur plan quota banner SFC template for uni-app easycom. */
  designId?: string;
  planName: string;
  usageLabel: string;
  percent?: number;
  tone?: MkQuotaBannerTone;
  upgradeLabel?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkQuotaBannerProps>(), {
  designId: 'solid',
  tone: 'warning',
  upgradeLabel: 'Upgrade plan',
  dismissible: false,
  dismissLabel: 'Dismiss',
});

const emit = defineEmits<{
  (e: 'upgrade'): void;
  (e: 'dismiss'): void;
}>();

const clampedPercent = computed(() => {
  if (props.percent === undefined || !Number.isFinite(props.percent)) return null;
  return Math.max(0, Math.min(100, Math.round(props.percent)));
});

const rootClass = computed(() =>
  [`mk-${props.designId}-quota-banner__root`, `mk-tone-${props.tone}`].join(' ')
);
</script>
