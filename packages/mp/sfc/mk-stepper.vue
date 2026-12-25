<template>
  <view :class="rootClass" role="group">
    <view
      :class="minusClass"
      role="button"
      aria-label="Decrease value"
      :aria-disabled="String(isMinusDisabled)"
      :hover-class="isMinusDisabled ? 'none' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="stepBy(-1)"
    >
      <text>−</text>
    </view>

    <input
      :class="`mk-${designId}-stepper__input`"
      :value="String(clampedValue)"
      :type="integer ? 'number' : 'digit'"
      :disabled="disabled || readOnly"
      role="spinbutton"
      :aria-valuenow="String(clampedValue)"
      :aria-valuemin="String(min)"
      :aria-valuemax="String(max)"
      @blur="handleInput"
      @confirm="handleInput"
    />

    <view
      :class="plusClass"
      role="button"
      aria-label="Increase value"
      :aria-disabled="String(isPlusDisabled)"
      :hover-class="isPlusDisabled ? 'none' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="stepBy(1)"
    >
      <text>+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkStepperProps {
  /** Mini-program quantity stepper SFC template for uni-app easycom. */
  designId?: string;
  modelValue: number;
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

const props = withDefaults(defineProps<MkStepperProps>(), {
  designId: 'solid',
  min: 0,
  max: 999,
  step: 1,
  integer: true,
  disabled: false,
  readOnly: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'change', value: number): void;
  (e: 'overlimit', direction: 'minus' | 'plus'): void;
}>();

function normalize(raw: number): number {
  const safeMin = Math.min(props.min, props.max);
  const safeMax = Math.max(props.min, props.max);
  const safeVal = Number.isFinite(raw) ? raw : safeMin;
  const rounded = props.integer ? Math.round(safeVal) : Number(safeVal.toFixed(4));
  return Math.max(safeMin, Math.min(safeMax, rounded));
}

const clampedValue = computed(() => normalize(props.modelValue));
const isMinusDisabled = computed(() => props.disabled || props.readOnly || clampedValue.value <= props.min);
const isPlusDisabled = computed(() => props.disabled || props.readOnly || clampedValue.value >= props.max);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-stepper__root`,
    props.disabled ? 'mk-state-disabled' : '',
    props.readOnly ? 'mk-state-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const minusClass = computed(() =>
  [`mk-${props.designId}-stepper__btn`, isMinusDisabled.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

const plusClass = computed(() =>
  [`mk-${props.designId}-stepper__btn`, isPlusDisabled.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function commit(next: number) {
  const value = normalize(next);
  if (value === clampedValue.value) return;
  emit('update:modelValue', value);
  emit('change', value);
}

function stepBy(direction: -1 | 1) {
  if (props.disabled || props.readOnly) return;
  if (direction === -1 && isMinusDisabled.value) {
    emit('overlimit', 'minus');
    return;
  }
  if (direction === 1 && isPlusDisabled.value) {
    emit('overlimit', 'plus');
    return;
  }
  const safeStep = props.step > 0 ? props.step : 1;
  commit(clampedValue.value + direction * safeStep);
}

function handleInput(event: { detail?: { value?: string }; target?: { value?: string } }) {
  if (props.disabled || props.readOnly) return;
  const raw = event.detail?.value ?? event.target?.value ?? '';
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return;
  commit(parsed);
}
</script>
