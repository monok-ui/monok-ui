<template>
  <view :class="rootClass" role="group" :aria-label="label || 'Date range'">
    <view :class="`mk-${designId}-date-range__display`">
      <view :class="`mk-${designId}-date-range__field`">
        <text :class="`mk-${designId}-date-range__caption`">{{ startLabel }}</text>
        <text :class="`mk-${designId}-date-range__value`">{{ snapshot.start || placeholder }}</text>
      </view>
      <text :class="`mk-${designId}-date-range__separator`" aria-hidden="true">→</text>
      <view :class="`mk-${designId}-date-range__field`">
        <text :class="`mk-${designId}-date-range__caption`">{{ endLabel }}</text>
        <text :class="`mk-${designId}-date-range__value`">{{ snapshot.end || placeholder }}</text>
      </view>
      <view
        v-if="clearable && (snapshot.start || snapshot.end)"
        :class="`mk-${designId}-date-range__clear`"
        role="button"
        aria-label="Clear date range"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleClear"
      >
        <text>{{ clearLabel }}</text>
      </view>
    </view>

    <text v-if="snapshot.dayCount !== null" :class="`mk-${designId}-date-range__meta`">
      {{ snapshot.dayCount }} {{ snapshot.dayCount === 1 ? 'day' : 'days' }}
    </text>

    <view v-if="presets.length > 0" :class="`mk-${designId}-date-range__presets`">
      <view
        v-for="preset in presets"
        :key="preset.id"
        :class="[
          `mk-${designId}-date-range__preset`,
          isPresetActive(preset) ? 'mk-state-active' : '',
        ]"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handlePreset(preset)"
      >
        <text>{{ preset.label }}</text>
      </view>
    </view>

    <slot :snapshot="snapshot" :select-date="selectDate" :clear="handleClear" />
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createDateRangeModel,
  type DateRangePreset,
  type DateRangeSnapshot,
} from '@monok-ui/mp/date-range';

export interface MkDateRangeProps {
  /** Easycom date-range SFC backed by pure zero-DOM `createDateRangeModel`. */
  designId?: string;
  modelValue?: { start: string | null; end: string | null };
  min?: string | null;
  max?: string | null;
  presets?: DateRangePreset[];
  label?: string;
  startLabel?: string;
  endLabel?: string;
  placeholder?: string;
  clearable?: boolean;
  clearLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkDateRangeProps>(), {
  designId: 'solid',
  modelValue: undefined,
  min: null,
  max: null,
  presets: () => [],
  label: '',
  startLabel: 'Start',
  endLabel: 'End',
  placeholder: 'YYYY-MM-DD',
  clearable: true,
  clearLabel: 'Clear',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: { start: string | null; end: string | null }): void;
  (e: 'change', snapshot: DateRangeSnapshot): void;
  (e: 'clear'): void;
}>();

const model = createDateRangeModel({
  initialStart: props.modelValue?.start ?? null,
  initialEnd: props.modelValue?.end ?? null,
  min: props.min,
  max: props.max,
});

const snapshot = ref<DateRangeSnapshot>(model.getSnapshot());
const unsub = model.subscribe((next) => {
  snapshot.value = next;
  emit('update:modelValue', { start: next.start, end: next.end });
  emit('change', next);
});

watch(
  () => [props.min, props.max] as const,
  ([nextMin, nextMax]) => {
    model.setBounds(nextMin, nextMax);
  }
);

watch(
  () => [props.modelValue?.start ?? null, props.modelValue?.end ?? null] as const,
  ([nextStart, nextEnd]) => {
    if (props.modelValue === undefined) return;
    model.setRange(nextStart, nextEnd);
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-date-range__root`,
    snapshot.value.complete ? 'mk-state-complete' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function selectDate(isoDate: string) {
  if (props.disabled) return;
  model.selectDate(isoDate);
}

function handlePreset(preset: DateRangePreset) {
  if (props.disabled) return;
  model.applyPreset(preset);
}

function handleClear() {
  if (props.disabled) return;
  if (model.clear()) {
    emit('clear');
  }
}

function isPresetActive(preset: DateRangePreset): boolean {
  return snapshot.value.start === preset.start && snapshot.value.end === preset.end;
}

onBeforeUnmount(unsub);
</script>
