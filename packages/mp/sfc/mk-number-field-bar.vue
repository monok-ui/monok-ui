<template>
  <view
    :class="rootClass"
    data-scope="number-field-bar"
    :data-disabled="disabled ? 'true' : 'false'"
    :data-readonly="readOnly ? 'true' : 'false'"
    :data-invalid="invalid ? 'true' : 'false'"
  >
    <view
      :class="`mk-${designId}-number-field-bar__decrement`"
      data-part="decrement"
      role="button"
      :aria-label="decrementLabel"
      :aria-disabled="!canDecrement ? 'true' : undefined"
      :hover-class="canDecrement ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleStep(-1)"
    >
      <text>−</text>
    </view>

    <input
      :class="`mk-${designId}-number-field-bar__control`"
      data-part="control"
      type="digit"
      :value="displayValue"
      :placeholder="placeholder"
      :disabled="disabled || readOnly"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="modelValue ?? undefined"
      @input="handleInput"
    />

    <view
      :class="`mk-${designId}-number-field-bar__increment`"
      data-part="increment"
      role="button"
      :aria-label="incrementLabel"
      :aria-disabled="!canIncrement ? 'true' : undefined"
      :hover-class="canIncrement ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleStep(1)"
    >
      <text>+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { clampStepValue } from '@monok-ui/mp/number-format';

export interface MkNumberFieldBarProps {
  /** Zero-blur numeric stepper bar SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: number | null;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
}

const props = withDefaults(defineProps<MkNumberFieldBarProps>(), {
  designId: 'solid',
  modelValue: null,
  min: undefined,
  max: undefined,
  step: 1,
  placeholder: '0',
  disabled: false,
  readOnly: false,
  invalid: false,
  decrementLabel: 'Decrease value',
  incrementLabel: 'Increase value',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void;
  (e: 'change', value: number | null): void;
}>();

const safeStep = computed(() =>
  typeof props.step === 'number' && Number.isFinite(props.step) && props.step > 0 ? props.step : 1
);

const minBound = computed(() =>
  typeof props.min === 'number' && Number.isFinite(props.min) ? props.min : -Number.MAX_SAFE_INTEGER
);

const maxBound = computed(() =>
  typeof props.max === 'number' && Number.isFinite(props.max) ? props.max : Number.MAX_SAFE_INTEGER
);

const canDecrement = computed(
  () =>
    !props.disabled &&
    !props.readOnly &&
    (props.modelValue === null || props.modelValue > minBound.value)
);

const canIncrement = computed(
  () =>
    !props.disabled &&
    !props.readOnly &&
    (props.modelValue === null || props.modelValue < maxBound.value)
);

const displayValue = computed(() =>
  props.modelValue !== null && Number.isFinite(props.modelValue) ? String(props.modelValue) : ''
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-number-field-bar__root`,
    props.disabled ? 'mk-disabled' : '',
    props.readOnly ? 'mk-readonly' : '',
    props.invalid ? 'mk-invalid' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleStep(direction: -1 | 1) {
  if (direction === -1 && !canDecrement.value) return;
  if (direction === 1 && !canIncrement.value) return;
  const base =
    props.modelValue !== null && Number.isFinite(props.modelValue)
      ? props.modelValue
      : minBound.value !== -Number.MAX_SAFE_INTEGER
        ? minBound.value
        : 0;
  const next = clampStepValue(
    base + direction * safeStep.value,
    minBound.value,
    maxBound.value,
    safeStep.value
  );
  emit('update:modelValue', next);
  emit('change', next);
}

function handleInput(event: { detail?: { value?: string } }) {
  if (props.disabled || props.readOnly) return;
  const raw = (event.detail?.value ?? '').trim().replace(/\u2212/g, '-');
  if (!raw) {
    emit('update:modelValue', null);
    emit('change', null);
    return;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  const next = clampStepValue(parsed, minBound.value, maxBound.value, safeStep.value);
  emit('update:modelValue', next);
  emit('change', next);
}
</script>
