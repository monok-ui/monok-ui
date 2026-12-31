<template>
  <mk-field :label="label" :description="description" :error="error">
    <view :class="part('number-input', 'field', { disabled: snapshot.disabled, invalid: Boolean(error), focus: snapshot.focused })">
      <view
        :class="part('number-input', 'decrement', { disabled: !snapshot.canDecrement })"
        role="button"
        :aria-label="theme.messages.decrease"
        :aria-disabled="!snapshot.canDecrement"
        @tap="send({ type: 'DECREMENT' })"
      >
        <text>−</text>
      </view>
      <input
        :class="part('number-input', 'control')"
        :type="precision && precision > 0 ? 'digit' : 'number'"
        :value="snapshot.formattedValue"
        :disabled="snapshot.disabled || snapshot.readOnly"
        :aria-label="label || ariaLabel"
        @focus="send({ type: 'FOCUS' })"
        @blur="onBlur"
        @confirm="onConfirm"
      />
      <view
        :class="part('number-input', 'increment', { disabled: !snapshot.canIncrement })"
        role="button"
        :aria-label="theme.messages.increase"
        :aria-disabled="!snapshot.canIncrement"
        @tap="send({ type: 'INCREMENT' })"
      >
        <text>+</text>
      </view>
    </view>
  </mk-field>
</template>

<script setup lang="ts">
import { createNumberInputMachine } from '@monok-ui/core/stepper';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';

const part = usePart();
const theme = useTheme();

export interface MkNumberInputProps {
  /** Current numeric value. Use with `v-model`. */
  modelValue?: number;
  /** Initial value without `v-model`. */
  defaultValue?: number;
  /** Minimum allowed value. */
  min?: number;
  /** Maximum allowed value. */
  max?: number;
  /** Increment step. */
  step?: number;
  /** Number of decimal places to display. */
  precision?: number;
  /** Visible field label. */
  label?: string;
  /** Help text below the field. */
  description?: string;
  /** Error message below the field. */
  error?: string;
  /** Disables editing and buttons. */
  disabled?: boolean;
  /** Blocks changes, by typing and with the buttons. The field cannot be focused. */
  readOnly?: boolean;
  /** Accessible name when `label` is omitted. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkNumberInputProps>(), {
  modelValue: undefined,
  defaultValue: 0,
  min: undefined,
  max: undefined,
  step: 1,
  precision: undefined,
  label: undefined,
  description: undefined,
  error: undefined,
  disabled: false,
  readOnly: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The number changed: after a step, on the confirm key, or when the field loses focus. */
  (e: 'update:modelValue', value: number): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: number): void;
}>();

const { snapshot, send } = useMachine(createNumberInputMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  min: props.min,
  max: props.max,
  step: props.step,
  precision: props.precision,
  disabled: props.disabled,
  readOnly: props.readOnly,
  onValueChange: (value: number) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

function commitInput(event: { detail?: { value?: string } }) {
  const text = event.detail?.value?.trim();
  // An empty field keeps its number.
  if (!text) return;
  const num = Number(text);
  if (Number.isFinite(num)) send({ type: 'SET', value: num });
}

function onBlur(event: { detail?: { value?: string } }) {
  commitInput(event);
  send({ type: 'BLUR' });
}

function onConfirm(event: { detail?: { value?: string } }) {
  commitInput(event);
}
</script>
