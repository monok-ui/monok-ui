<template>
  <view v-if="loading" :class="rootClass" role="status" aria-busy="true" :aria-label="label">
    <view v-if="avatar" :class="`mk-${designId}-skeleton__avatar`" aria-hidden="true" />

    <view :class="`mk-${designId}-skeleton__body`">
      <view v-if="title" :class="`mk-${designId}-skeleton__title`" aria-hidden="true" />
      <view
        v-for="rowIndex in normalizedRows"
        :key="rowIndex"
        :class="[
          `mk-${designId}-skeleton__row`,
          rowIndex === normalizedRows && normalizedRows > 1 ? 'mk-skeleton-row-short' : '',
        ]"
        aria-hidden="true"
      />
    </view>
  </view>
  <slot v-else />
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkSkeletonProps {
  /** Loading placeholder skeleton SFC template for uni-app easycom. */
  designId?: string;
  loading?: boolean;
  rows?: number;
  title?: boolean;
  avatar?: boolean;
  animated?: boolean;
  round?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkSkeletonProps>(), {
  designId: 'solid',
  loading: true,
  rows: 3,
  title: true,
  avatar: false,
  animated: true,
  round: false,
  label: 'Loading',
});

const normalizedRows = computed(() => Math.max(0, Math.trunc(props.rows)));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-skeleton__root`,
    props.animated ? 'mk-skeleton-animated' : '',
    props.round ? 'mk-skeleton-round' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
