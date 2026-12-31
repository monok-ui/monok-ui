<template>
  <view
    :class="part('radio-group', 'root', { disabled: snapshot.disabled, orientation })"
    role="radiogroup"
    :aria-label="label || ariaLabel"
  >
    <view v-if="label" :class="part('radio-group', 'label')">{{ label }}</view>
    <view
      v-for="item in items"
      :key="item.value"
      :class="itemClass(item)"
      role="radio"
      :aria-checked="item.value === snapshot.value"
      :aria-disabled="Boolean(snapshot.disabled || item.disabled)"
      @tap="onSelect(item)"
    >
      <view :class="part('radio-group', 'control', { state: item.value === snapshot.value ? 'checked' : 'unchecked' })">
        <view v-if="item.value === snapshot.value" :class="part('radio-group', 'indicator')" aria-hidden="true" />
      </view>
      <view :class="part('radio-group', 'text')">
        <text :class="part('radio-group', 'item-label')">{{ item.label }}</text>
        <text v-if="item.description" :class="part('radio-group', 'description')">{{ item.description }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { createRadioGroupMachine } from '@monok-ui/core/radio-group';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkRadioItem {
  /** Option value. */
  value: string;
  /** Visible option label. */
  label: string;
  /** Optional description under the label. */
  description?: string;
  /** Disables selecting this option. */
  disabled?: boolean;
}

export interface MkRadioGroupProps {
  /** Available radio options. */
  items: readonly MkRadioItem[];
  /** Selected value. Use with `v-model`. */
  modelValue?: string;
  /** Initial selected value without `v-model`. */
  defaultValue?: string;
  /** Visible heading above the options. */
  label?: string;
  /** Accessible name when `label` is omitted. */
  ariaLabel?: string;
  /** Layout direction of the options. */
  orientation?: 'vertical' | 'horizontal';
  /** Disables the whole group. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkRadioGroupProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  label: undefined,
  ariaLabel: undefined,
  orientation: 'vertical',
  disabled: false,
});

const emit = defineEmits<{
  /** Another option was selected. */
  (e: 'update:modelValue', value: string): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string): void;
}>();

const { snapshot, send } = useMachine(createRadioGroupMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  items: props.items.map(({ value, disabled }) => ({ value, disabled })),
  disabled: props.disabled,
  autoSelect: false,
  onValueChange: (value: string) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

const itemClass = (item: MkRadioItem) =>
  part('radio-group', 'item', {
    state: item.value === snapshot.value.value ? 'checked' : 'unchecked',
    disabled: snapshot.value.disabled || item.disabled,
  });

function onSelect(item: MkRadioItem) {
  if (snapshot.value.disabled || item.disabled) return;
  send({ type: 'SELECT', value: item.value });
}
</script>
