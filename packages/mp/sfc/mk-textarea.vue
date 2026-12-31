<template>
  <mk-field :label="label" :description="description" :error="error">
    <view :class="part('textarea', 'root', { disabled, invalid: Boolean(error), focus: snapshot.focused })">
      <textarea
        :class="part('textarea', 'control', { disabled, invalid: Boolean(error), focus: snapshot.focused })"
        :value="snapshot.value"
        :placeholder="placeholder"
        :placeholder-class="part('input', 'placeholder')"
        :disabled="disabled"
        :maxlength="maxLength"
        :auto-height="autoHeight"
        :name="name"
        :aria-label="label || ariaLabel"
        @input="onInput"
        @focus="send({ type: 'FOCUS' })"
        @blur="onBlur"
      />
    </view>
  </mk-field>
</template>

<script setup lang="ts">
import { createInputMachine } from '@monok-ui/core/input';
import { useMachine, usePart } from './internal/shared';
import MkField from './mk-field.vue';

const part = usePart();

export interface MkTextareaProps {
  /** Text content. Use with `v-model`. */
  modelValue?: string;
  /** Initial text without `v-model`. */
  defaultValue?: string;
  /** Visible field label. */
  label?: string;
  /** Help text below the field. */
  description?: string;
  /** Error message below the field. */
  error?: string;
  /** Placeholder text when empty. */
  placeholder?: string;
  /** Disables editing. */
  disabled?: boolean;
  /** Grows height automatically with content. */
  autoHeight?: boolean;
  /** Maximum characters allowed (`-1` for unlimited). */
  maxLength?: number;
  /** Form field name. */
  name?: string;
  /** Accessible name when `label` is omitted. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkTextareaProps>(), {
  modelValue: undefined,
  defaultValue: '',
  label: undefined,
  description: undefined,
  error: undefined,
  placeholder: undefined,
  disabled: false,
  autoHeight: false,
  maxLength: -1,
  name: undefined,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The text changed. */
  (e: 'update:modelValue', value: string): void;
  /** The field lost focus. */
  (e: 'blur'): void;
}>();

const { snapshot, send } = useMachine(createInputMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  invalid: Boolean(props.error),
  maxLength: props.maxLength < 0 ? undefined : props.maxLength,
  onValueChange: (value: string) => emit('update:modelValue', value),
}));

const onInput = (event: { detail?: { value?: string } }) =>
  send({ type: 'CHANGE', value: event.detail?.value ?? '' });

const onBlur = () => {
  send({ type: 'BLUR' });
  emit('blur');
};
</script>
