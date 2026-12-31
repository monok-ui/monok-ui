<template>
  <view
    :class="part('toggle-group', 'root', { disabled: snapshot.disabled })"
    role="group"
    :aria-label="label || ariaLabel"
  >
    <view
      v-for="item in items"
      :key="item.value"
      :class="itemClass(item)"
      :hover-class="snapshot.disabled || item.disabled ? 'none' : 'mk-pressed'"
      role="button"
      :aria-pressed="isPressed(item.value)"
      :aria-disabled="Boolean(snapshot.disabled || item.disabled)"
      @tap="onToggle(item)"
    >
      <text :class="part('toggle-group', 'label')">{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { createToggleGroupMachine } from '@monok-ui/core/toggle-group';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkToggleGroupItem {
  /** Option identifier. */
  value: string;
  /** Visible option label. */
  label: string;
  /** Disables this option. */
  disabled?: boolean;
}

export interface MkToggleGroupProps {
  /** Items rendered inside the segmented bar. */
  items: readonly MkToggleGroupItem[];
  /** Selected values. Use with `v-model`. */
  modelValue?: string[];
  /** Initial selected values without `v-model`. */
  defaultValue?: string[];
  /** Allows multiple items to be pressed at once. */
  multiple?: boolean;
  /** Keeps at least one item pressed. */
  required?: boolean;
  /** Disables all items. */
  disabled?: boolean;
  /** Accessible name for the group. */
  label?: string;
  /** Fallback accessible name. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkToggleGroupProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  multiple: false,
  required: false,
  disabled: false,
  label: undefined,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** A button was pressed or released. Passes all pressed values. */
  (e: 'update:modelValue', value: string[]): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string[]): void;
}>();

const { snapshot, send } = useMachine(createToggleGroupMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  multiple: props.multiple,
  required: props.required,
  disabled: props.disabled,
  onValueChange: (value: string[]) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

const isPressed = (value: string) => snapshot.value.value.includes(value);
const itemClass = (item: MkToggleGroupItem) =>
  part('toggle-group', 'item', {
    state: isPressed(item.value) ? 'on' : 'off',
    disabled: snapshot.value.disabled || item.disabled,
  });

function onToggle(item: MkToggleGroupItem) {
  if (snapshot.value.disabled || item.disabled) return;
  send({ type: 'TOGGLE', value: item.value });
}
</script>
