<template>
  <view
    :class="part('separator', 'root', { orientation, labeled: Boolean(label || $slots.default) })"
    :role="semantics.role"
    :aria-orientation="semantics.ariaOrientation"
  >
    <view :class="part('separator', 'line')" aria-hidden="true" />
    <view v-if="label || $slots.default" :class="part('separator', 'label')"><slot>{{ label }}</slot></view>
    <view v-if="label || $slots.default" :class="part('separator', 'line')" aria-hidden="true" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { resolveSeparatorSemantics } from '@monok-ui/core/separator';
import { usePart } from './internal/shared';

const part = usePart();

export interface MkSeparatorProps {
  /** Direction of the dividing line. */
  orientation?: 'horizontal' | 'vertical';
  /** Hides the line from screen readers when true. Set false to expose `role="separator"`. */
  decorative?: boolean;
  /** Optional text centered between the line segments. */
  label?: string;
}

/** @slot default - Text between the line segments, in place of `label`. */
const props = withDefaults(defineProps<MkSeparatorProps>(), {
  orientation: 'horizontal',
  decorative: true,
  label: '',
});
const semantics = computed(() => resolveSeparatorSemantics(props));
</script>
