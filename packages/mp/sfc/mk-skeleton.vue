<template>
  <view
    v-if="loading"
    :class="part('skeleton', 'root', { animated, round })"
    role="status"
    aria-busy="true"
    :aria-label="label || theme.messages.loading"
  >
    <view v-if="avatar" :class="part('skeleton', 'avatar')" aria-hidden="true" />
    <view :class="part('skeleton', 'body')">
      <view v-if="title" :class="part('skeleton', 'title')" aria-hidden="true" />
      <view
        v-for="rowIndex in normalizedRows"
        :key="rowIndex"
        :class="part('skeleton', 'line', { short: rowIndex === normalizedRows && normalizedRows > 1 })"
        aria-hidden="true"
      />
    </view>
  </view>
  <slot v-else />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkSkeletonProps {
  /** Shows the skeleton placeholder when true, or the default slot when false. */
  loading?: boolean;
  /** Number of placeholder text lines. */
  rows?: number;
  /** Shows a thicker title line above the rows. */
  title?: boolean;
  /** Shows a circular avatar placeholder on the left. */
  avatar?: boolean;
  /** Animates the shimmer pulse. */
  animated?: boolean;
  /** Rounds all corners into pills. */
  round?: boolean;
  /** Accessible status label. */
  label?: string;
}

/** @slot default - Content shown once `loading` is false. */
const props = withDefaults(defineProps<MkSkeletonProps>(), {
  loading: true,
  rows: 3,
  title: true,
  avatar: false,
  animated: true,
  round: false,
  label: undefined,
});

const normalizedRows = computed(() => Math.max(0, Math.trunc(props.rows)));
</script>
