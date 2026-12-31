<template>
  <mk-field :label="label" :description="description" :error="error">
    <view
      :class="triggerClass"
      role="button"
      aria-haspopup="dialog"
      :aria-label="[label || ariaLabel, valueText || placeholderText].filter(Boolean).join(', ')"
      :aria-expanded="snapshot.open"
      :aria-disabled="disabled || readOnly"
      @tap="send({ type: 'OPEN' })"
    >
      <text :class="part('date-picker', 'value')">{{ valueText || placeholderText }}</text>
      <view :class="part('date-picker', 'icon')" aria-hidden="true" />
    </view>
  </mk-field>
  <mk-popup :open="snapshot.open" :label="label || ariaLabel || theme.messages.datePicker" @dismiss="close">
    <view :class="part('popup', 'heading')">{{ label || ariaLabel || theme.messages.datePicker }}</view>
    <view :class="part('popup', 'close')" role="button" :aria-label="theme.messages.close" @tap="close">×</view>
    <view :class="part('date-picker', 'header')">
      <view
        :class="part('date-picker', 'previous', { disabled: !snapshot.canGoBack })"
        hover-class="mk-pressed"
        role="button"
        :aria-label="theme.messages.previousMonth"
        :aria-disabled="!snapshot.canGoBack"
        @tap="move('previous-month', snapshot.canGoBack)"
      >
        <view :class="part('pagination', 'chevron-left')" />
      </view>
      <text :class="part('date-picker', 'title')" aria-live="polite">{{ monthText }}</text>
      <view
        :class="part('date-picker', 'next', { disabled: !snapshot.canGoForward })"
        hover-class="mk-pressed"
        role="button"
        :aria-label="theme.messages.nextMonth"
        :aria-disabled="!snapshot.canGoForward"
        @tap="move('next-month', snapshot.canGoForward)"
      >
        <view :class="part('pagination', 'chevron-right')" />
      </view>
    </view>
    <view :class="part('date-picker', 'grid')">
      <view :class="part('date-picker', 'row')" aria-hidden="true">
        <text v-for="(name, index) in weekdays" :key="index" :class="part('date-picker', 'weekday')">{{ name }}</text>
      </view>
      <view v-for="(week, row) in weeks" :key="row" :class="part('date-picker', 'row')">
        <view
          v-for="day in week"
          :key="day.date"
          :class="part('date-picker', 'day', { outside: day.outside, today: day.today, selected: day.selected, disabled: day.disabled })"
          role="button"
          :aria-label="day.name"
          :aria-pressed="day.selected"
          :aria-current="day.today ? 'date' : undefined"
          :aria-disabled="day.disabled"
          @tap="send({ type: 'SELECT', date: day.date })"
        >
          {{ day.day }}
        </view>
      </view>
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  createDatePickerMachine,
  formatDay,
  getToday,
  getWeekStart,
  type DatePickerMove,
} from '@monok-ui/core/date-picker';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';
import MkPopup from './mk-popup.vue';

const part = usePart();
const theme = useTheme();

export interface MkDatePickerProps {
  /** Day as `YYYY-MM-DD`, or `null` when empty. Use with `v-model`. */
  modelValue?: string | null;
  /** Initial day without `v-model`. */
  defaultValue?: string;
  /** First day that can be chosen, as `YYYY-MM-DD`. */
  min?: string;
  /** Last day that can be chosen, as `YYYY-MM-DD`. */
  max?: string;
  /** Returns true for a day that cannot be chosen. */
  isDateDisabled?: (date: string) => boolean;
  /** First day of the week. 0 is Sunday. Follows the language when left out. */
  weekStart?: number;
  /** Text while no day is chosen. */
  placeholder?: string;
  /** Visible label above the field. Also the heading of the calendar. */
  label?: string;
  /** Help text. */
  description?: string;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks the field. */
  disabled?: boolean;
  /** Keeps the day visible but fixed. */
  readOnly?: boolean;
  /** Name for screen readers and heading of the calendar when there is no `label`. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkDatePickerProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  weekStart: undefined,
  placeholder: undefined,
  label: undefined,
  description: undefined,
  error: undefined,
  invalid: false,
  disabled: false,
  readOnly: false,
  ariaLabel: undefined,
});
const emit = defineEmits<{
  /** Another day was chosen. The calendar closes by itself. */
  (e: 'update:modelValue', value: string | null): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string | null): void;
  /** The calendar opened or closed. Only informs, because there is no `open` prop. */
  (e: 'update:open', open: boolean): void;
}>();

const { snapshot, send } = useMachine(createDatePickerMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  min: props.min,
  max: props.max,
  isDateDisabled: props.isDateDisabled,
  weekStart: props.weekStart ?? getWeekStart(theme.value.locale),
  today: getToday(),
  disabled: props.disabled,
  readOnly: props.readOnly,
  onValueChange: (value: string | null) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
  onOpenChange: (open: boolean) => emit('update:open', open),
}));

const triggerClass = computed(() =>
  part('date-picker', 'trigger', {
    state: snapshot.value.open ? 'open' : 'closed',
    invalid: props.invalid || Boolean(props.error),
    placeholder: !snapshot.value.value,
    disabled: props.disabled,
  })
);
const placeholderText = computed(() => props.placeholder ?? theme.value.messages.chooseDate);
const valueText = computed(() =>
  snapshot.value.value ? formatDay(snapshot.value.value, theme.value.locale, { dateStyle: 'medium' }) : ''
);
const monthText = computed(() =>
  formatDay(snapshot.value.weeks[1]![0]!.date, theme.value.locale, { month: 'long', year: 'numeric' })
);
const weekdays = computed(() =>
  snapshot.value.weeks[0]!.map(({ date }) => formatDay(date, theme.value.locale, { weekday: 'narrow' }))
);
/** Nothing to work out while the calendar is closed. */
const weeks = computed(() =>
  snapshot.value.open
    ? snapshot.value.weeks.map((week) =>
        week.map((day) => ({ ...day, name: formatDay(day.date, theme.value.locale, { dateStyle: 'full' }) }))
      )
    : []
);

const close = () => send({ type: 'CLOSE' });
const move = (to: DatePickerMove, enabled: boolean) => {
  if (enabled) send({ type: 'MOVE', to });
};
</script>
