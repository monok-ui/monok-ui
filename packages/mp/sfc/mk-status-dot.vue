<template>
  <view
    :class="rootClass"
    :role="label ? 'status' : undefined"
    :aria-label="label || undefined"
    :data-tone="tone"
    :data-size="size"
    :data-pulse="String(pulse)"
  >
    <view
      :class="`mk-${designId}-status-dot__dot`"
      aria-hidden="true"
    />
    <text v-if="label && showLabel" :class="`mk-${designId}-status-dot__label`">
      {{ label }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkStatusDotTone =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'accent'
  | 'info';
export type MkStatusDotSize = 'sm' | 'md' | 'lg';

export interface MkStatusDotProps {
  /** Compact accessible status dot SFC template for uni-app easycom. */
  designId?: string;
  tone?: MkStatusDotTone;
  size?: MkStatusDotSize;
  pulse?: boolean;
  label?: string;
  showLabel?: boolean;
}

const props = withDefaults(defineProps<MkStatusDotProps>(), {
  designId: 'solid',
  tone: 'neutral',
  size: 'md',
  pulse: false,
  label: '',
  showLabel: false,
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-status-dot__root`,
    `mk-tone-${props.tone}`,
    `mk-size-${props.size}`,
    props.pulse ? 'mk-state-pulse' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
