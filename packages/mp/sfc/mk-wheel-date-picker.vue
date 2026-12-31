<template>
  <mk-wheel-picker
    :columns="model.columns"
    :model-value="model.wheelValue"
    :disabled="disabled"
    :aria-label="resolvedLabel"
    @update:model-value="handleChange"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  applyWheelDateSelection,
  buildWheelDatePickerModel,
  type WheelDatePickerMode,
  type WheelValue,
} from '@monok-ui/core/wheel';
import { useTheme } from './internal/shared';
import MkWheelPicker from './mk-wheel-picker.vue';

const theme = useTheme();

export type { WheelDatePickerMode };

export interface MkWheelDatePickerProps {
  /** Selects date only, time only, or combined date and time wheels. */
  mode?: WheelDatePickerMode;
  /** Controlled ISO value (`YYYY-MM-DD`, `HH:mm`, or `YYYY-MM-DDTHH:mm`). Use with `v-model`. */
  modelValue?: string;
  /** Initial ISO value when uncontrolled. */
  defaultValue?: string;
  /** Minimum selectable ISO date/time string. */
  min?: string;
  /** Maximum selectable ISO date/time string. */
  max?: string;
  /** Interval in minutes for the minute wheel. */
  minuteStep?: number;
  /** BCP-47 locale for month names, column order, and hour cycle. Follows `mk-provider` when left out. */
  locale?: string;
  /** Disables interaction across all wheels. */
  disabled?: boolean;
  /** Accessible name for the picker group. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkWheelDatePickerProps>(), {
  mode: 'date',
  modelValue: undefined,
  defaultValue: undefined,
  min: undefined,
  max: undefined,
  minuteStep: 1,
  locale: undefined,
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** Another date or time was chosen. Passes it in the ISO form that fits `mode`. */
  (e: 'update:modelValue', value: string): void
}>();

const innerValue = ref<string | undefined>(props.defaultValue);

const model = computed(() => {
  const m = theme.value.messages;
  return buildWheelDatePickerModel({
    mode: props.mode,
    value: props.modelValue !== undefined ? props.modelValue : innerValue.value,
    locale: props.locale ?? theme.value.locale,
    min: props.min,
    max: props.max,
    minuteStep: props.minuteStep,
    labels: {
      year: m.year,
      month: m.month,
      day: m.day,
      hour: m.hour,
      minute: m.minute,
      dayPeriod: m.dayPeriod,
    },
  });
});

const resolvedLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel;
  const m = theme.value.messages;
  if (props.mode === 'time') return m.timePicker;
  if (props.mode === 'datetime') return m.dateTimePicker;
  return m.datePicker;
});

function handleChange(nextWheel: WheelValue) {
  const current = model.value;
  let changedCol: string | null = null;
  for (const col of current.columns) {
    if (nextWheel[col.id] !== current.wheelValue[col.id]) {
      changedCol = col.id;
      break;
    }
  }
  if (!changedCol) return;
  const selected = nextWheel[changedCol];
  if (selected === undefined) return;
  const nextIso = applyWheelDateSelection({
    mode: props.mode,
    current: current.parts,
    columnId: changedCol,
    selectedValue: selected,
    is12Hour: current.is12Hour,
    min: props.min,
    max: props.max,
  });
  if (props.modelValue === undefined) innerValue.value = nextIso;
  if (nextIso !== current.formattedValue) emit('update:modelValue', nextIso);
}
</script>
