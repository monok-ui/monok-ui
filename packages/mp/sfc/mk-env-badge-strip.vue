<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label"
    data-scope="env-badge-strip"
    :data-environment="environment"
    :data-count="entries.length"
  >
    <text
      :class="`mk-${designId}-env-badge-strip__env`"
      data-part="env"
    >
      {{ environmentLabel }}
    </text>
    <view
      v-for="item in entries"
      :key="item.key"
      :class="`mk-${designId}-env-badge-strip__item`"
      data-part="item"
    >
      <text :class="`mk-${designId}-env-badge-strip__key`" data-part="key">{{ item.key }}</text>
      <text :class="`mk-${designId}-env-badge-strip__value`" data-part="value">{{ item.value }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkEnvName = 'production' | 'staging' | 'preview' | 'development';

export interface MkEnvBadgeEntry {
  key: string;
  value: string;
}

export interface MkEnvBadgeStripProps {
  /** Zero-blur deployment environment metadata badge strip SFC template for uni-app easycom. */
  designId?: string;
  environment?: MkEnvName;
  label?: string;
  entries?: readonly MkEnvBadgeEntry[];
}

const props = withDefaults(defineProps<MkEnvBadgeStripProps>(), {
  designId: 'solid',
  environment: 'production',
  label: 'Environment metadata',
  entries: () => [],
});

const environmentLabel = computed(() => props.environment.toUpperCase());

const rootClass = computed(() =>
  [
    `mk-${props.designId}-env-badge-strip__root`,
    `mk-env-${props.environment}`,
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
