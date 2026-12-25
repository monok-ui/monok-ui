<template>
  <view
    :class="rootClass"
    role="checkbox"
    :aria-checked="ariaChecked"
    :aria-disabled="disabled ? 'true' : undefined"
    :hover-class="disabled ? 'none' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleToggle"
  >
    <view :class="controlClass">
      <text :class="indicatorClass">{{ glyph }}</text>
    </view>
    <view v-if="$slots.default || label" :class="`mk-${designId}-checkbox__label`">
      <slot>{{ label }}</slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkCheckboxState = boolean | 'indeterminate';

export interface MkCheckboxProps {
  designId?: string;
  modelValue?: MkCheckboxState;
  checked?: MkCheckboxState;
  indeterminate?: boolean;
  disabled?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkCheckboxProps>(), {
  designId: 'solid',
  modelValue: undefined,
  checked: undefined,
  indeterminate: false,
  disabled: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', checked: boolean): void;
  (e: 'change', checked: boolean): void;
}>();

const effectiveState = computed<MkCheckboxState>(() => {
  if (props.indeterminate) return 'indeterminate';
  if (props.modelValue !== undefined) return props.modelValue;
  return props.checked ?? false;
});

const stateToken = computed(() => {
  if (effectiveState.value === 'indeterminate') return 'indeterminate';
  return effectiveState.value ? 'checked' : 'unchecked';
});

const ariaChecked = computed(() => {
  if (effectiveState.value === 'indeterminate') return 'mixed';
  return effectiveState.value ? 'true' : 'false';
});

const glyph = computed(() => {
  if (effectiveState.value === 'indeterminate') return '−';
  return effectiveState.value ? '✓' : '';
});

const rootClass = computed(() =>
  [`mk-${props.designId}-checkbox__root`, props.disabled ? 'mk-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

const controlClass = computed(() =>
  [`mk-${props.designId}-checkbox__control`, `mk-state-${stateToken.value}`].join(' ')
);

const indicatorClass = computed(() =>
  [`mk-${props.designId}-checkbox__indicator`, `mk-state-${stateToken.value}`].join(' ')
);

function handleToggle() {
  if (props.disabled) return;
  // Indeterminate resolves to checked (true), matching @monok/checkbox@1
  const next = effectiveState.value === 'indeterminate' ? true : !effectiveState.value;
  emit('update:modelValue', next);
  emit('change', next);
}
</script>
