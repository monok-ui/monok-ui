<template>
  <view :class="part('empty-state', 'root')">
    <view v-if="$slots.icon" :class="part('empty-state', 'icon')" aria-hidden="true"><slot name="icon" /></view>
    <view :class="part('empty-state', 'title')" role="heading" :aria-level="headingLevel">
      <slot name="title">{{ title }}</slot>
    </view>
    <view v-if="description || $slots.description" :class="part('empty-state', 'description')">
      <slot name="description">{{ description }}</slot>
    </view>
    <view v-if="$slots.action" :class="part('empty-state', 'action')"><slot name="action" /></view>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export interface MkEmptyStateProps {
  /** Main heading explaining that there is nothing to show. */
  title: string;
  /** Short helper text below the title. */
  description?: string;
  /** Heading level for screen readers. */
  headingLevel?: number;
}

/**
 * @slot icon - Decorative icon above the title.
 * @slot title - Heading in place of `title`.
 * @slot description - Text in place of `description`.
 * @slot action - Action below the text, such as a button to create something.
 */
withDefaults(defineProps<MkEmptyStateProps>(), { description: '', headingLevel: 3 });
</script>
