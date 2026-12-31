<template>
  <view
    :class="part('switch', 'root', { disabled })"
    role="switch"
    :aria-checked="snapshot.checked"
    :aria-disabled="disabled"
    :aria-label="label || ariaLabel"
    @tap="onTap"
  >
    <view :class="part('switch', 'track', { state: snapshot.state })">
      <view :class="part('switch', 'thumb', { state: snapshot.state })"></view>
    </view>
    <view v-if="label || description" :class="part('field', 'text')">
      <text v-if="label" :class="part('switch', 'label')">{{ label }}</text>
      <text v-if="description" :class="part('field', 'description')">{{ description }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { createSwitchMachine } from '@monok-ui/core/switch';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

const props = defineProps({
  /** State. Use with `v-model`. */
  modelValue: { type: Boolean, default: undefined },
  /** Initial state without `v-model`. */
  defaultChecked: { type: Boolean, default: false },
  /** Tappable label beside the switch. */
  label: { type: String, default: '' },
  /** Help text below the label. */
  description: { type: String, default: '' },
  /** Blocks the switch. */
  disabled: { type: Boolean, default: false },
  /** Keeps the state visible but fixed. */
  readOnly: { type: Boolean, default: false },
  /** Name for screen readers when there is no `label`. */
  ariaLabel: { type: String, default: undefined },
});
const emit = defineEmits<{
  /** The switch was turned on or off. */
  (e: 'update:modelValue', checked: boolean): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', checked: boolean): void;
}>();

const { snapshot, send } = useMachine(createSwitchMachine, () => ({
  checked: props.modelValue,
  defaultChecked: props.defaultChecked,
  disabled: props.disabled,
  readOnly: props.readOnly,
  onCheckedChange: (next: boolean) => {
    emit('update:modelValue', next);
    emit('change', next);
  },
}));
const onTap = () => send({ type: 'TOGGLE' });
</script>
