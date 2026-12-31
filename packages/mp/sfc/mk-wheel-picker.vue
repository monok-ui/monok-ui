<template>
  <view
    :class="part('wheel-picker', 'root', { disabled })"
    role="group"
    :aria-label="ariaLabel || theme.messages.wheelPicker"
    :aria-disabled="disabled"
  >
    <picker-view
      :class="part('wheel-picker', 'picker')"
      :value="selectedIndices"
      indicator-style="height: 36px; border-top: 0; border-bottom: 0;"
      :indicator-class="part('wheel-picker', 'highlight')"
      :mask-style="'background: transparent;'"
      :style="pickerStyle"
      @change="onChange"
    >
      <picker-view-column
        v-for="column in columns"
        :key="column.id"
        :class="part('wheel-picker', 'column')"
        :aria-label="column.label"
      >
        <view
          v-for="item in column.items"
          :key="item.value"
          :class="part('wheel-picker', 'item', { disabled: item.disabled, selected: item.value === currentValue[column.id] })"
        >
          <text :class="part('wheel-picker', 'item-label')">{{ item.label }}</text>
        </view>
      </picker-view-column>
    </picker-view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  findNearestEnabledWheelIndex,
  resolveWheelValue,
  type WheelColumn,
  type WheelValue,
} from '@monok-ui/core/wheel';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export type { WheelColumn, WheelValue };

export interface MkWheelPickerProps {
  /** Column definitions displayed side by side. */
  columns: readonly WheelColumn[];
  /** Controlled selected value per column id. Use with `v-model`. */
  modelValue?: WheelValue;
  /** Initial selected value per column id without `v-model`. */
  defaultValue?: WheelValue;
  /** Disables interaction across all columns. */
  disabled?: boolean;
  /** Accessible name for the wheel group. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkWheelPickerProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** Another item was chosen in a column. Passes the chosen value of every column. */
  (e: 'update:modelValue', value: WheelValue): void
}>();

const innerValue = ref<WheelValue>(resolveWheelValue(props.columns, props.defaultValue));
const currentValue = computed(() =>
  resolveWheelValue(props.columns, props.modelValue !== undefined ? props.modelValue : innerValue.value)
);

const selectedIndices = computed(() =>
  props.columns.map((column) => {
    const idx = column.items.findIndex((item) => item.value === currentValue.value[column.id]);
    return idx >= 0 ? idx : 0;
  })
);

const pickerStyle = computed(
  () => `width: 100%; height: 216px; ${props.disabled ? 'pointer-events: none; opacity: 0.45;' : ''}`
);

function onChange(event: { detail?: { value?: number[] } }) {
  if (props.disabled) return;
  const rawIndices = event.detail?.value;
  if (!rawIndices) return;
  const next: WheelValue = { ...currentValue.value };
  let changed = false;
  props.columns.forEach((column, colIdx) => {
    const rawIdx = rawIndices[colIdx] ?? 0;
    const enabledIdx = findNearestEnabledWheelIndex(column.items, rawIdx);
    const chosen = enabledIdx >= 0 ? column.items[enabledIdx] : column.items[0];
    if (chosen && chosen.value !== next[column.id]) {
      next[column.id] = chosen.value;
      changed = true;
    }
  });
  if (!changed) return;
  if (props.modelValue === undefined) innerValue.value = next;
  emit('update:modelValue', next);
}
</script>
