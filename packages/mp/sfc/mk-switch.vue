<template>
  <view
    :class="switchProps.rootClass"
    role="switch"
    :aria-checked="switchProps.ariaChecked"
    :aria-disabled="switchProps.disabled ? 'true' : undefined"
    @tap="handleToggle"
  >
    <view
      :class="switchProps.trackClass"
      :hover-class="switchProps.hoverClass"
      :hover-start-time="0"
      :hover-stay-time="90"
    >
      <view :class="switchProps.thumbClass" />
    </view>
    <view v-if="$slots.default || label" :class="`mk-${designId}-switch__label`">
      <slot>{{ label }}</slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { getMpSwitchProps } from '@monok-ui/mp/helpers';

export interface MkSwitchProps {
  designId?: string;
  modelValue?: boolean;
  checked?: boolean;
  disabled?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkSwitchProps>(), {
  designId: 'solid',
  modelValue: undefined,
  checked: undefined,
  disabled: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', checked: boolean): void;
  (e: 'change', checked: boolean): void;
}>();

const effectiveChecked = computed(() =>
  props.modelValue !== undefined ? props.modelValue : Boolean(props.checked)
);

const switchProps = computed(() =>
  getMpSwitchProps({
    designId: props.designId,
    checked: effectiveChecked.value,
    disabled: props.disabled,
  })
);

function handleToggle() {
  if (props.disabled) return;
  const next = !effectiveChecked.value;
  emit('update:modelValue', next);
  emit('change', next);
}
</script>
