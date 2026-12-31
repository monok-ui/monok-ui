<template>
  <view :class="part('search-field', 'root', { focused: snapshot.focused })" role="search">
    <view :class="part('search-field', 'field', { disabled })">
      <view :class="part('search-field', 'icon')" aria-hidden="true">
        <view :class="part('search-field', 'magnifier')" />
      </view>
      <input
        :class="part('search-field', 'control')"
        type="text"
        :value="snapshot.value"
        :placeholder="placeholder || theme.messages.search"
        :placeholder-class="part('input', 'placeholder')"
        :name="name"
        :disabled="disabled"
        confirm-type="search"
        :aria-label="ariaLabel || theme.messages.search"
        @input="onInput"
        @focus="send({ type: 'FOCUS' })"
        @blur="send({ type: 'BLUR' })"
        @confirm="onConfirm"
      />
      <view
        v-if="snapshot.showClear"
        :class="part('search-field', 'clear')"
        role="button"
        :aria-label="theme.messages.clear"
        @tap.stop="onClear"
      >
        <view :class="part('search-field', 'clear-mark')" aria-hidden="true" />
      </view>
    </view>
    <view
      v-if="cancelable && (snapshot.focused || snapshot.value)"
      :class="part('search-field', 'cancel')"
      hover-class="mk-pressed"
      role="button"
      @tap="onCancel"
    >
      {{ theme.messages.cancel }}
    </view>
  </view>
</template>

<script setup lang="ts">
import { createInputMachine } from '@monok-ui/core/input';
import { useMachine, usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkSearchFieldProps {
  /** Text of the field. Use with `v-model`. */
  modelValue?: string;
  /** Initial text without `v-model`. */
  defaultValue?: string;
  /** Shows a Cancel button while the field is in use. */
  cancelable?: boolean;
  /** Placeholder text when empty. */
  placeholder?: string;
  /** Form field name. */
  name?: string;
  /** Disables typing and clearing. */
  disabled?: boolean;
  /** Accessible name for the input. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkSearchFieldProps>(), {
  modelValue: undefined,
  defaultValue: '',
  cancelable: false,
  placeholder: undefined,
  name: undefined,
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The text changed, by typing, the clear button or Cancel. */
  (e: 'update:modelValue', value: string): void;
  /** The search key of the keyboard was pressed. */
  (e: 'submit', value: string): void;
  /** Cancel was tapped. The field is cleared first. */
  (e: 'cancel'): void;
}>();

const { snapshot, send } = useMachine(createInputMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  clearable: true,
  onValueChange: (value: string) => emit('update:modelValue', value),
}));

const onInput = (event: { detail: { value: string } }) =>
  send({ type: 'CHANGE', value: event.detail.value });

const onConfirm = (event: { detail?: { value?: string } }) => {
  const value = event.detail?.value ?? snapshot.value.value;
  emit('submit', value);
};

const onClear = () => send({ type: 'CLEAR' });

const onCancel = () => {
  send({ type: 'CLEAR' });
  send({ type: 'BLUR' });
  emit('cancel');
};
</script>
