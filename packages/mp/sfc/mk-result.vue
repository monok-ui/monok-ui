<template>
  <view :class="rootClass" role="status">
    <view :class="`mk-${designId}-result__icon`">
      <slot name="icon">
        <text :class="`mk-${designId}-result__glyph`">{{ defaultGlyph }}</text>
      </slot>
    </view>

    <text v-if="title" :class="`mk-${designId}-result__title`">{{ title }}</text>
    <text v-if="description" :class="`mk-${designId}-result__description`">{{ description }}</text>

    <view v-if="$slots.default" :class="`mk-${designId}-result__extra`">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkResultStatus = 'success' | 'error' | 'warning' | 'info' | 'empty';

export interface MkResultProps {
  /** Inspired by TDesign Mobile `t-result`. */
  designId?: string;
  status?: MkResultStatus;
  title?: string;
  description?: string;
}

const GLYPHS: Record<MkResultStatus, string> = {
  success: '✓',
  error: '!',
  warning: '▲',
  info: 'i',
  empty: '○',
};

const props = withDefaults(defineProps<MkResultProps>(), {
  designId: 'solid',
  status: 'info',
  title: '',
  description: '',
});

const defaultGlyph = computed(() => GLYPHS[props.status]);

const rootClass = computed(() =>
  [`mk-${props.designId}-result__root`, `mk-status-${props.status}`].join(' ')
);
</script>
