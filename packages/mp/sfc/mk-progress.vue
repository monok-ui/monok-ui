<template>
  <view
    :class="part('progress', 'root', { state: snapshot.indeterminate ? 'indeterminate' : 'determinate' })"
    role="progressbar"
    :aria-label="label || 'Progress'"
    :aria-valuemin="snapshot.min"
    :aria-valuemax="snapshot.max"
    :aria-valuenow="snapshot.indeterminate ? undefined : snapshot.value ?? 0"
  >
    <view v-if="label || showValue" :class="part('progress', 'header')">
      <text v-if="label" :class="part('progress', 'label')">{{ label }}</text>
      <text v-if="showValue && !snapshot.indeterminate" :class="part('progress', 'value')">
        {{ Math.round(snapshot.percent ?? 0) }}%
      </text>
    </view>
    <view :class="part('progress', 'track')">
      <view
        :class="part('progress', 'indicator', { indeterminate: snapshot.indeterminate })"
        :style="indicatorStyle"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createProgressMachine } from '@monok-ui/core/progress';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkProgressProps {
  /** Current value; omit or pass `null` for indeterminate state. */
  value?: number | null;
  /** Backwards-compatible percentage value (0..100). */
  percent?: number;
  /** Minimum value. */
  min?: number;
  /** Maximum value. */
  max?: number;
  /** Accessible and optional visible label. */
  label?: string;
  /** Shows the percentage beside the label. */
  showValue?: boolean;
  /** Shows the percentage beside the label (legacy alias). */
  showLabel?: boolean;
}

const props = withDefaults(defineProps<MkProgressProps>(), {
  value: undefined,
  percent: undefined,
  min: 0,
  max: 100,
  label: undefined,
  showValue: false,
  showLabel: false,
});

const effectiveValue = computed(() =>
  props.value !== undefined ? props.value : props.percent !== undefined ? props.percent : null
);
const showValue = computed(() => props.showValue || props.showLabel);

const { snapshot } = useMachine(createProgressMachine, () => ({
  value: effectiveValue.value,
  min: props.min,
  max: props.max,
}));

const indicatorStyle = computed(() =>
  snapshot.value.indeterminate ? '' : `width: ${snapshot.value.percent ?? 0}%;`
);
</script>
