<template>
  <view :class="rootClass">
    <view :class="`mk-${designId}-wizard__steps`" role="list">
      <view
        v-for="(stepItem, index) in steps"
        :key="stepItem.id"
        :class="stepClass(stepItem, index)"
        role="listitem"
        :aria-current="index === currentStep ? 'step' : undefined"
        :aria-disabled="String(Boolean(stepItem.disabled))"
        :hover-class="!stepItem.disabled ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="handleStepTap(index, stepItem)"
      >
        <text :class="`mk-${designId}-wizard__step-index`">{{ index + 1 }}</text>
        <view :class="`mk-${designId}-wizard__step-copy`">
          <text :class="`mk-${designId}-wizard__step-label`">{{ stepItem.label }}</text>
          <text
            v-if="stepItem.description"
            :class="`mk-${designId}-wizard__step-desc`"
          >
            {{ stepItem.description }}
          </text>
        </view>
      </view>
    </view>

    <view :class="`mk-${designId}-wizard__panel`">
      <slot :step="currentStep" :step-id="activeStep?.id ?? ''" :step-item="activeStep" />
    </view>

    <view :class="`mk-${designId}-wizard__actions`">
      <button
        :class="prevClass"
        :disabled="!canPrev"
        :hover-class="canPrev ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="prev"
      >
        {{ prevLabel }}
      </button>
      <button
        :class="nextClass"
        :disabled="steps.length === 0"
        :hover-class="steps.length > 0 ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="isLastStep ? emitComplete() : next()"
      >
        {{ isLastStep ? completeLabel : nextLabel }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export interface MkWizardStep {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface MkWizardProps {
  /** Multi-step Wizard SFC template for uni-app easycom. */
  designId?: string;
  steps: MkWizardStep[];
  modelValue?: number;
  linear?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  completeLabel?: string;
}

const props = withDefaults(defineProps<MkWizardProps>(), {
  designId: 'solid',
  modelValue: 0,
  linear: false,
  prevLabel: 'Back',
  nextLabel: 'Next',
  completeLabel: 'Done',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'stepchange', payload: { step: number; previousStep: number; stepId: string }): void;
  (e: 'complete'): void;
}>();

function clampIndex(idx: number): number {
  if (props.steps.length === 0) return 0;
  return Math.max(0, Math.min(props.steps.length - 1, Math.trunc(idx)));
}

const currentStep = ref(clampIndex(props.modelValue));

watch(
  () => props.modelValue,
  (nextVal) => {
    currentStep.value = clampIndex(nextVal);
  }
);

const activeStep = computed(() => props.steps[currentStep.value] ?? null);
const isLastStep = computed(
  () => props.steps.length > 0 && findAdjacentEnabled(1) === null
);
const canPrev = computed(() => findAdjacentEnabled(-1) !== null);

const rootClass = computed(() => `mk-${props.designId}-wizard__root`);
const prevClass = computed(() =>
  [`mk-${props.designId}-wizard__prev`, !canPrev.value ? 'mk-disabled' : '']
    .filter(Boolean)
    .join(' ')
);
const nextClass = computed(() =>
  [`mk-${props.designId}-wizard__next`, props.steps.length === 0 ? 'mk-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function findAdjacentEnabled(direction: -1 | 1): number | null {
  let idx = currentStep.value + direction;
  while (idx >= 0 && idx < props.steps.length) {
    if (!props.steps[idx]?.disabled) return idx;
    idx += direction;
  }
  return null;
}

function stepClass(item: MkWizardStep, index: number): string {
  const status = item.disabled
    ? 'disabled'
    : index === currentStep.value
      ? 'active'
      : index < currentStep.value
        ? 'completed'
        : 'pending';
  return [`mk-${props.designId}-wizard__step`, `mk-status-${status}`].join(' ');
}

function goTo(targetIndex: number): boolean {
  if (props.steps.length === 0) return false;
  const clamped = clampIndex(targetIndex);
  const target = props.steps[clamped];
  if (!target || target.disabled || clamped === currentStep.value) return false;
  const previousStep = currentStep.value;
  currentStep.value = clamped;
  emit('update:modelValue', clamped);
  emit('stepchange', { step: clamped, previousStep, stepId: target.id });
  return true;
}

function next(): boolean {
  const candidate = findAdjacentEnabled(1);
  if (candidate === null) return false;
  return goTo(candidate);
}

function prev(): boolean {
  const candidate = findAdjacentEnabled(-1);
  if (candidate === null) return false;
  return goTo(candidate);
}

function handleStepTap(index: number, item: MkWizardStep) {
  if (item.disabled) return;
  if (props.linear && index > currentStep.value) return;
  goTo(index);
}

function emitComplete() {
  emit('complete');
}

defineExpose({ goTo, next, prev });
</script>
