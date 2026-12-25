<template>
  <view
    :class="rootClass"
    role="button"
    :aria-label="ariaLabel || label || 'Action'"
    :aria-disabled="String(disabled)"
    :hover-class="disabled ? 'none' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <slot name="icon">
      <text v-if="icon" :class="`mk-${designId}-fab__icon`">{{ icon }}</text>
    </slot>
    <text v-if="label" :class="`mk-${designId}-fab__label`">{{ label }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkFabPlacement = 'bottom-right' | 'bottom-left' | 'bottom-center';
export type MkFabSize = 'sm' | 'md' | 'lg';
export type MkFabVariant = 'primary' | 'ink' | 'surface';

export interface MkFabProps {
  /** Floating action button SFC template for uni-app easycom. */
  designId?: string;
  icon?: string;
  label?: string;
  ariaLabel?: string;
  placement?: MkFabPlacement;
  size?: MkFabSize;
  variant?: MkFabVariant;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkFabProps>(), {
  designId: 'solid',
  icon: '+',
  label: '',
  ariaLabel: '',
  placement: 'bottom-right',
  size: 'md',
  variant: 'primary',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-fab__root`,
    `mk-placement-${props.placement}`,
    `mk-size-${props.size}`,
    `mk-variant-${props.variant}`,
    props.label ? 'mk-fab-extended' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap(event: unknown) {
  if (props.disabled) return;
  emit('click', event);
}
</script>
