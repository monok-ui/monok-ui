<template>
  <view
    :class="rootClass"
    :role="clickable ? 'button' : 'status'"
    :hover-class="clickable && !disabled ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <text v-if="prefix" :class="`mk-${designId}-tag__prefix`">{{ prefix }}</text>
    <slot>
      <text :class="`mk-${designId}-tag__label`">{{ text }}</text>
    </slot>
    <view
      v-if="closeable"
      :class="`mk-${designId}-tag__close`"
      role="button"
      aria-label="Remove tag"
      @tap.stop="handleClose"
    >
      <text>×</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkTagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
export type MkTagVariant = 'soft' | 'solid' | 'outline';
export type MkTagSize = 'sm' | 'md' | 'lg';

export interface MkTagProps {
  /** Compact badge/tag SFC template for uni-app easycom. */
  designId?: string;
  text?: string;
  prefix?: string;
  tone?: MkTagTone;
  variant?: MkTagVariant;
  size?: MkTagSize;
  round?: boolean;
  closeable?: boolean;
  clickable?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkTagProps>(), {
  designId: 'solid',
  text: '',
  prefix: '',
  tone: 'neutral',
  variant: 'soft',
  size: 'md',
  round: false,
  closeable: false,
  clickable: false,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
  (e: 'close'): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-tag__root`,
    `mk-tone-${props.tone}`,
    `mk-variant-${props.variant}`,
    `mk-size-${props.size}`,
    props.round ? 'mk-tag-round' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap(event: unknown) {
  if (props.disabled || !props.clickable) return;
  emit('click', event);
}

function handleClose() {
  if (props.disabled) return;
  emit('close');
}
</script>
