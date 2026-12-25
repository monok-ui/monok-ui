<template>
  <view :class="rootClass">
    <input
      :class="`mk-${designId}-password-input__control`"
      :value="modelValue"
      :password="!revealed"
      :type="revealed ? 'text' : 'password'"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @confirm="handleConfirm"
    />
    <view
      v-if="toggleable"
      :class="`mk-${designId}-password-input__toggle`"
      role="button"
      :aria-label="revealed ? hideLabel : showLabel"
      :aria-pressed="String(revealed)"
      :hover-class="disabled ? 'none' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="toggleVisibility"
    >
      <text>{{ revealed ? hideLabel : showLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkPasswordInputProps {
  /** Password input with show/hide toggle for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  placeholder?: string;
  disabled?: boolean;
  maxlength?: number;
  toggleable?: boolean;
  showLabel?: string;
  hideLabel?: string;
  defaultRevealed?: boolean;
}

const props = withDefaults(defineProps<MkPasswordInputProps>(), {
  designId: 'solid',
  modelValue: '',
  placeholder: 'Enter password',
  disabled: false,
  maxlength: 140,
  toggleable: true,
  showLabel: 'Show',
  hideLabel: 'Hide',
  defaultRevealed: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'toggle', revealed: boolean): void;
  (e: 'focus', event: unknown): void;
  (e: 'blur', event: unknown): void;
  (e: 'confirm', value: string): void;
}>();

const revealed = ref(props.defaultRevealed);
const focused = ref(false);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-password-input__root`,
    focused.value ? 'mk-state-focused' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function readInputValue(event: unknown): string {
  const detail = (event as { detail?: { value?: string } } | null)?.detail;
  if (detail && typeof detail.value === 'string') return detail.value;
  const target = (event as { target?: { value?: string } } | null)?.target;
  return typeof target?.value === 'string' ? target.value : '';
}

function handleInput(event: unknown) {
  emit('update:modelValue', readInputValue(event));
}

function handleFocus(event: unknown) {
  focused.value = true;
  emit('focus', event);
}

function handleBlur(event: unknown) {
  focused.value = false;
  emit('blur', event);
}

function handleConfirm(event: unknown) {
  emit('confirm', readInputValue(event));
}

function toggleVisibility() {
  if (props.disabled) return;
  revealed.value = !revealed.value;
  emit('toggle', revealed.value);
}
</script>
