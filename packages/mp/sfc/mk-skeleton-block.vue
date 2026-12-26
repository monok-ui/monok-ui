<template>
  <view
    :class="rootClass"
    role="status"
    aria-busy="true"
    :aria-label="label"
    :style="blockStyle"
    :data-shape="shape"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkSkeletonBlockProps {
  /** Atomic loading placeholder block SFC template for uni-app easycom. */
  designId?: string;
  shape?: 'line' | 'rect' | 'circle';
  width?: string;
  height?: string;
  animated?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkSkeletonBlockProps>(), {
  designId: 'solid',
  shape: 'line',
  width: '100%',
  height: '16px',
  animated: true,
  label: 'Loading',
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-skeleton-block__root`,
    `mk-shape-${props.shape}`,
    props.animated ? 'mk-animated' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const blockStyle = computed(() => ({
  inlineSize: props.width,
  blockSize: props.height,
}));
</script>
