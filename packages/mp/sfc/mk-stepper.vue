<template>
  <view
    :class="part('stepper', 'root', { orientation })"
    role="list"
    :aria-label="label || theme.messages.stepperLabel"
  >
    <view
      v-for="(item, index) in steps"
      :key="item.value"
      :class="part('stepper', 'item', { state: stepState(index), orientation })"
      role="listitem"
    >
      <view
        :class="part('stepper', 'step', { interactive: interactive && !item.disabled })"
        :role="interactive ? 'button' : undefined"
        :aria-current="index === current ? 'step' : undefined"
        @tap="onSelect(item, index)"
      >
        <view :class="part('stepper', 'indicator', { state: stepState(index) })">
          <view v-if="stepState(index) === 'complete'" :class="part('stepper', 'check')" aria-hidden="true" />
          <text v-else>{{ index + 1 }}</text>
        </view>
        <view :class="part('stepper', 'content')">
          <text :class="part('stepper', 'label')">{{ item.label }}</text>
          <text v-if="item.description" :class="part('stepper', 'description')">{{ item.description }}</text>
        </view>
      </view>
      <view
        v-if="index < steps.length - 1"
        :class="part('stepper', 'connector', { state: index < current ? 'complete' : 'upcoming' })"
        aria-hidden="true"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkStepperItem {
  /** Step identifier. */
  value: string;
  /** Step title. */
  label: string;
  /** Optional subtitle below the title. */
  description?: string;
  /** Disables tapping this step when interactive. */
  disabled?: boolean;
}

export interface MkStepperProps {
  /** Ordered step definitions. */
  steps: readonly MkStepperItem[];
  /** Zero-based index of the active step. */
  current: number;
  /** Layout direction. */
  orientation?: 'horizontal' | 'vertical';
  /** Allows tapping steps to jump directly. */
  interactive?: boolean;
  /** Accessible name for the step list. */
  label?: string;
}

const props = withDefaults(defineProps<MkStepperProps>(), {
  orientation: 'horizontal',
  interactive: false,
  label: undefined,
});

const emit = defineEmits<{
  /** A step was tapped. Fires only with `interactive`, and not for a disabled step. */
  (e: 'select', index: number, value: string): void
}>();

const stepState = (index: number) =>
  index < props.current ? 'complete' : index === props.current ? 'current' : 'upcoming';

function onSelect(item: MkStepperItem, index: number) {
  if (!props.interactive || item.disabled) return;
  emit('select', index, item.value);
}
</script>
