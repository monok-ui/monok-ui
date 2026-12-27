<template>
  <view
    v-if="loading"
    :class="part('spinner', 'root', { size })"
    role="status"
    aria-live="polite"
    :aria-label="label || theme.messages.loading"
  >
    <view :class="part('spinner', 'indicator', { size })" aria-hidden="true" />
    <text v-if="showLabel" :class="part('spinner', 'label')">{{ label || theme.messages.loading }}</text>
  </view>
</template>

<script setup lang="ts">
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkSpinnerProps {
  /** Whether the spinner is shown. */
  loading?: boolean;
  /** Visual size preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Accessible status label. */
  label?: string;
  /** Shows the label beside the spinner. */
  showLabel?: boolean;
}

withDefaults(defineProps<MkSpinnerProps>(), {
  loading: true,
  size: 'md',
  label: undefined,
  showLabel: false,
});
</script>
