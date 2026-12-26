<template>
  <view
    :class="rootClass"
    role="slider"
    data-scope="angle-slider"
    :aria-label="label || 'Angle slider'"
    :aria-valuemin="snapshot.min"
    :aria-valuemax="snapshot.max"
    :aria-valuenow="snapshot.value"
    :aria-valuetext="snapshot.ariaValueText"
    :aria-disabled="snapshot.disabled ? 'true' : undefined"
    :aria-readonly="snapshot.readOnly ? 'true' : undefined"
    :data-disabled="String(snapshot.disabled)"
    :data-readonly="String(snapshot.readOnly)"
    :style="rootStyle"
  >
    <view :class="`mk-${designId}-angle-slider__dial`">
      <view
        :class="`mk-${designId}-angle-slider__thumb`"
        :style="thumbStyle"
        aria-hidden="true"
      />
      <text :class="`mk-${designId}-angle-slider__value`">{{ snapshot.ariaValueText }}</text>
    </view>

    <view :class="`mk-${designId}-angle-slider__controls`">
      <view
        :class="`mk-${designId}-angle-slider__btn`"
        role="button"
        aria-label="Decrease angle"
        :aria-disabled="isLocked ? 'true' : undefined"
        :hover-class="isLocked ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(-snapshot.step)"
      >
        <text>−</text>
      </view>
      <view
        :class="`mk-${designId}-angle-slider__btn`"
        role="button"
        aria-label="Rotate counterclockwise 45 degrees"
        :aria-disabled="isLocked ? 'true' : undefined"
        :hover-class="isLocked ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(-snapshot.largeStep)"
      >
        <text>-{{ snapshot.largeStep }}°</text>
      </view>
      <view
        :class="`mk-${designId}-angle-slider__btn`"
        role="button"
        aria-label="Rotate clockwise 45 degrees"
        :aria-disabled="isLocked ? 'true' : undefined"
        :hover-class="isLocked ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(snapshot.largeStep)"
      >
        <text>+{{ snapshot.largeStep }}°</text>
      </view>
      <view
        :class="`mk-${designId}-angle-slider__btn`"
        role="button"
        aria-label="Increase angle"
        :aria-disabled="isLocked ? 'true' : undefined"
        :hover-class="isLocked ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(snapshot.step)"
      >
        <text>+</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpAngleSliderModel,
  type MpAngleSliderSnapshot,
} from '@monok-ui/mp/angle-slider';

export interface MkAngleSliderProps {
  /** Zero-DOM circular AngleSlider SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: number;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  wrap?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkAngleSliderProps>(), {
  designId: 'solid',
  modelValue: 0,
  min: 0,
  max: 360,
  step: 1,
  largeStep: 45,
  wrap: true,
  disabled: false,
  readOnly: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'change', value: number): void;
}>();

const model = createMpAngleSliderModel({
  defaultValue: props.modelValue,
  min: props.min,
  max: props.max,
  step: props.step,
  largeStep: props.largeStep,
  wrap: props.wrap,
  disabled: props.disabled,
  readOnly: props.readOnly,
  onValueChange: (val) => {
    emit('update:modelValue', val);
    emit('change', val);
  },
});

const snapshot = ref<MpAngleSliderSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    if (next !== undefined && next !== snapshot.value.value) {
      model.setValue(next);
    }
  }
);

watch(
  () => props.wrap,
  (next) => {
    model.setWrap(Boolean(next));
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

watch(
  () => props.readOnly,
  (next) => {
    model.setReadOnly(Boolean(next));
  }
);

const isLocked = computed(() => snapshot.value.disabled || snapshot.value.readOnly);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-angle-slider__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
    snapshot.value.readOnly ? 'mk-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const rootStyle = computed(() => ({
  '--mk-angle': snapshot.value.angleCss,
}));

const thumbStyle = computed(() => ({
  transform: `rotate(${snapshot.value.angleCss})`,
}));

function handleStep(delta: number) {
  model.step(delta);
}
</script>
