<template>
  <view :class="part('badge', 'root', { tone })">
    <slot>{{ label }}</slot>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export interface MkBadgeProps {
  /** Badge text when not using the default slot. */
  label?: string;
  /** Color tone of the badge. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
}

/** @slot default - Text in place of `label`. */
withDefaults(defineProps<MkBadgeProps>(), {
  label: undefined,
  tone: 'neutral',
});
</script>
