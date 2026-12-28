<template>
  <view
    :class="part('checkbox', 'root', { disabled, bare: !label && !description })"
    role="checkbox"
    :aria-checked="snapshot.indeterminate ? 'mixed' : snapshot.checked"
    :aria-disabled="disabled"
    :aria-label="label || ariaLabel"
    @tap="onTap"
  >
    <view :class="part('checkbox', 'control', { state: snapshot.state })">
      <view :class="part('checkbox', 'indicator', { state: snapshot.state })"><text>{{ snapshot.indeterminate ? '−' : '✓' }}</text></view>
    </view>
    <view v-if="label || description" :class="part('field', 'text')">
      <text v-if="label" :class="part('checkbox', 'label')">{{ label }}</text>
      <text v-if="description" :class="part('field', 'description')">{{ description }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';
import { createCheckboxMachine } from '@monok-ui/core/checkbox';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

const props = defineProps({
  /** State. Use with `v-model`. */
  modelValue: { type: [Boolean, String] as PropType<boolean | 'indeterminate'>, default: undefined },
  /** Initial state without `v-model`. */
  defaultChecked: { type: [Boolean, String] as PropType<boolean | 'indeterminate'>, default: false },
  label: { type: String, default: '' },
  /** Help text below the label. */
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  /** Keeps the state visible but fixed. */
  readOnly: { type: Boolean, default: false },
  ariaLabel: { type: String, default: undefined },
});
const emit = defineEmits<{
  (e: 'update:modelValue', checked: boolean | 'indeterminate'): void;
  (e: 'change', checked: boolean | 'indeterminate'): void;
}>();

const { snapshot, send } = useMachine(createCheckboxMachine, () => ({
  checked: props.modelValue,
  defaultChecked: props.defaultChecked,
  disabled: props.disabled,
  readOnly: props.readOnly,
  onCheckedChange: (next: boolean | 'indeterminate') => {
    emit('update:modelValue', next);
    emit('change', next);
  },
}));
const onTap = () => send({ type: 'TOGGLE' });
</script>
