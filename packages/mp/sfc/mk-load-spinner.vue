<template>
  <view
    :class="rootClass"
    role="status"
    aria-live="polite"
    :aria-label="label || 'Loading'"
  >
    <view :class="`mk-${designId}-load-spinner__ring`" aria-hidden="true" />
    <text v-if="showLabel && label" :class="`mk-${designId}-load-spinner__label`">
      {{ label }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkLoadSpinnerSize = 'sm' | 'md' | 'lg';
export type MkLoadSpinnerTone = 'default' | 'accent' | 'inverted';

export interface MkLoadSpinnerProps {
  /** WXSS-safe loading spinner SFC template for uni-app easycom. */
  designId?: string;
  size?: MkLoadSpinnerSize;
  tone?: MkLoadSpinnerTone;
  label?: string;
  showLabel?: boolean;
}

const props = withDefaults(defineProps<MkLoadSpinnerProps>(), {
  designId: 'solid',
  size: 'md',
  tone: 'default',
  label: 'Loading',
  showLabel: false,
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-load-spinner__root`,
    `mk-size-${props.size}`,
    `mk-tone-${props.tone}`,
  ].join(' ')
);
</script>
