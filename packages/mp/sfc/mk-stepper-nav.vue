<template>
  <view
    :class="rootClass"
    role="navigation"
    :aria-label="ariaLabel"
    data-scope="stepper-nav"
    :data-current-index="String(currentIndex)"
    :data-linear="String(linear)"
    :data-disabled="String(disabled)"
  >
    <view
      v-for="(step, idx) in steps"
      :key="step.id"
      :class="[
        `mk-${designId}-stepper-nav__step`,
        idx === currentIndex ? 'mk-current' : '',
        idx < currentIndex ? 'mk-completed' : '',
        isStepDisabled(step, idx) ? 'mk-disabled' : '',
      ]"
      role="button"
      data-part="step"
      :data-step-id="step.id"
      :data-state="idx === currentIndex ? 'current' : idx < currentIndex ? 'completed' : 'upcoming'"
      :aria-current="idx === currentIndex ? 'step' : undefined"
      :aria-disabled="isStepDisabled(step, idx) ? 'true' : undefined"
      :hover-class="isStepDisabled(step, idx) ? '' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleSelect(step, idx)"
    >
      <text :class="`mk-${designId}-stepper-nav__index`">{{ idx + 1 }}</text>
      <text :class="`mk-${designId}-stepper-nav__label`">{{ step.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export interface MkStepperNavStep {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface MkStepperNavProps {
  /** Zero-blur clickable stepper navigation SFC template for uni-app easycom. */
  designId?: string;
  steps: MkStepperNavStep[];
  currentIndex?: number;
  linear?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkStepperNavProps>(), {
  designId: 'solid',
  currentIndex: 0,
  linear: false,
  disabled: false,
  ariaLabel: 'Steps',
});

const emit = defineEmits<{
  (e: 'stepChange', payload: { index: number; id: string }): void;
}>();

const maxReached = ref(Math.max(0, props.currentIndex));

watch(
  () => props.currentIndex,
  (next) => {
    if (next > maxReached.value) {
      maxReached.value = next;
    }
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-stepper-nav__root`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function findNextEnabledAfter(fromIndex: number): number {
  for (let i = fromIndex + 1; i < props.steps.length; i += 1) {
    if (!props.steps[i]?.disabled) return i;
  }
  return fromIndex;
}

function isStepDisabled(step: MkStepperNavStep, idx: number): boolean {
  if (props.disabled || step.disabled) return true;
  if (!props.linear) return false;
  if (idx <= maxReached.value) return false;
  return idx !== findNextEnabledAfter(maxReached.value);
}

function handleSelect(step: MkStepperNavStep, idx: number) {
  if (isStepDisabled(step, idx) || idx === props.currentIndex) return;
  if (idx > maxReached.value) {
    maxReached.value = idx;
  }
  emit('stepChange', { index: idx, id: step.id });
}
</script>
