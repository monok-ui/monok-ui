<template>
  <mk-field :label="label" :description="description" :error="error">
    <view
      :class="part('input', 'field', { focus: snapshot.focused, invalid: snapshot.invalid, disabled })"
    >
      <input
        :class="part('input', 'control')"
        :value="snapshot.value"
        :type="type"
        :password="password"
        :placeholder="placeholder"
        :placeholder-class="part('input', 'placeholder')"
        :disabled="disabled"
        :maxlength="maxLength"
        :name="name"
        :confirm-type="confirmType"
        :aria-label="label || ariaLabel"
        @input="onInput"
        @focus="send({ type: 'FOCUS' })"
        @blur="onBlur"
        @confirm="emit('confirm', snapshot.value)"
      />
      <view v-if="snapshot.showClear" :class="part('input', 'clear-trigger')" role="button" @tap="onClear">
        {{ theme.messages.clear }}
      </view>
    </view>
  </mk-field>
</template>

<script setup lang="ts">
import { createInputMachine } from '@monok-ui/core/input';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';

const part = usePart();

export interface MkInputProps {
  /** Text of the field. Use with `v-model`. */
  modelValue?: string;
  /** Initial text without `v-model`. */
  defaultValue?: string;
  /** Visible label above the field. Also its name for screen readers. */
  label?: string;
  /** Help text below the field. */
  description?: string;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** Keyboard: `text`, `number`, `digit` or `idcard`. */
  type?: string;
  /** Hides the characters, for passwords. */
  password?: boolean;
  /** Blocks the field. */
  disabled?: boolean;
  /** Shows a clear button once the field has text. */
  clearable?: boolean;
  /** Most characters allowed. `-1` means no limit. */
  maxLength?: number;
  /** Field name for form submission, passed to the native `input`. */
  name?: string;
  /** Confirm key of the keyboard: `send`, `search`, `next`, `go` or `done`. */
  confirmType?: string;
  /** Name for screen readers when there is no `label`. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkInputProps>(), {
  modelValue: undefined,
  defaultValue: '',
  label: undefined,
  description: undefined,
  error: undefined,
  placeholder: undefined,
  type: 'text',
  password: false,
  disabled: false,
  clearable: false,
  maxLength: -1,
  name: undefined,
  confirmType: 'done',
  ariaLabel: undefined,
});
const emit = defineEmits<{
  /** The text changed, by typing or with the clear button. */
  (e: 'update:modelValue', value: string): void;
  /** The field lost focus. */
  (e: 'blur'): void;
  /** The confirm key of the keyboard was pressed. */
  (e: 'confirm', value: string): void;
}>();

const theme = useTheme();
const { snapshot, send } = useMachine(createInputMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  invalid: Boolean(props.error),
  clearable: props.clearable,
  maxLength: props.maxLength < 0 ? undefined : props.maxLength,
  onValueChange: (value: string) => emit('update:modelValue', value),
}));

const onInput = (event: { detail: { value: string } }) =>
  send({ type: 'CHANGE', value: event.detail.value });
const onBlur = () => {
  send({ type: 'BLUR' });
  emit('blur');
};
const onClear = () => send({ type: 'CLEAR' });
</script>
