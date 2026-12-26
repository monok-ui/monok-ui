<template>
  <view
    :class="rootClass"
    data-scope="steps-progress"
    :data-step="String(snapshot.step)"
    :data-count="String(snapshot.count)"
    :data-percent="String(snapshot.percent)"
    :data-completed="String(snapshot.isCompleted)"
    :data-linear="String(snapshot.linear)"
  >
    <view
      :class="`mk-${designId}-steps-progress__bar`"
      role="progressbar"
      :aria-label="ariaLabel"
      aria-valuemin="0"
      :aria-valuemax="String(Math.max(0, snapshot.count - 1))"
      :aria-valuenow="String(snapshot.step)"
    >
      <view
        :class="`mk-${designId}-steps-progress__fill`"
        :style="{ width: `${snapshot.percent}%` }"
      />
    </view>

    <view v-if="labels.length > 0" :class="`mk-${designId}-steps-progress__list`">
      <view
        v-for="(itemLabel, idx) in labels.slice(0, snapshot.count)"
        :key="`${idx}-${itemLabel}`"
        :class="[
          `mk-${designId}-steps-progress__item`,
          `mk-state-${snapshot.states[idx] ?? 'upcoming'}`,
        ]"
        :data-state="snapshot.states[idx] ?? 'upcoming'"
        :aria-current="snapshot.states[idx] === 'current' ? 'step' : undefined"
        @tap.stop="handleGoTo(idx)"
      >
        <text>{{ itemLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpStepsProgressModel,
  type MpStepsProgressSnapshot,
} from '@monok-ui/mp/steps-progress';

export interface MkStepsProgressProps {
  /** Zero-blur steps progress bar SFC template for uni-app easycom. */
  designId?: string;
  count: number;
  modelValue?: number;
  linear?: boolean;
  labels?: string[];
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkStepsProgressProps>(), {
  designId: 'solid',
  modelValue: 0,
  linear: false,
  labels: () => [],
  ariaLabel: 'Steps progress',
});

const emit = defineEmits<{
  (e: 'update:modelValue', nextStep: number): void;
  (e: 'stepChange', nextStep: number): void;
  (e: 'complete'): void;
}>();

const model = createMpStepsProgressModel({
  count: props.count,
  defaultStep: props.modelValue,
  linear: props.linear,
  onStepChange: (nextStep) => {
    emit('update:modelValue', nextStep);
    emit('stepChange', nextStep);
  },
  onComplete: () => {
    emit('complete');
  },
});

const snapshot = ref<MpStepsProgressSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.count,
  (nextCount) => {
    model.setCount(nextCount);
  }
);

watch(
  () => props.modelValue,
  (nextStep) => {
    if (nextStep !== snapshot.value.step) {
      model.goTo(nextStep);
    }
  }
);

watch(
  () => props.linear,
  (nextLinear) => {
    model.setLinear(Boolean(nextLinear));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-steps-progress__root`,
    snapshot.value.isCompleted ? 'mk-completed' : '',
    snapshot.value.linear ? 'mk-linear' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleGoTo(idx: number) {
  model.goTo(idx);
}

defineExpose({
  next: () => model.next(),
  prev: () => model.prev(),
  goTo: (targetStep: number) => model.goTo(targetStep),
  complete: () => model.complete(),
  reset: () => model.reset(),
});
</script>
