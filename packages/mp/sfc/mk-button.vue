<template>
  <button
    :class="buttonProps.class"
    :hover-class="buttonProps.hoverClass"
    :hover-start-time="buttonProps.hoverStartTime"
    :hover-stay-time="buttonProps.hoverStayTime"
    :disabled="buttonProps.disabled"
    :loading="buttonProps.loading"
    :open-type="openType"
    @tap="handleTap"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { getMpButtonProps } from '@monok-ui/mp/helpers';

export interface MkButtonProps {
  designId?: string;
  variant?: 'primary' | 'ink' | 'surface' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  state?: 'idle' | 'pending' | 'completed' | 'error';
  disabled?: boolean;
  openType?: string;
}

const props = withDefaults(defineProps<MkButtonProps>(), {
  designId: 'solid',
  variant: 'primary',
  size: 'md',
  state: 'idle',
  disabled: false,
  openType: undefined,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
  (e: 'press', event: unknown): void;
}>();

const buttonProps = computed(() =>
  getMpButtonProps({
    designId: props.designId,
    variant: props.variant,
    size: props.size,
    state: props.state,
    disabled: props.disabled,
  })
);

function handleTap(event: unknown) {
  if (buttonProps.value.disabled) return;
  emit('press', event);
  emit('click', event);
}
</script>
