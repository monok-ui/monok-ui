<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label || 'Range slider'"
    data-scope="range-slider"
    :data-dir="snapshot.direction"
    :data-disabled="String(snapshot.disabled)"
  >
    <view :class="`mk-${designId}-range-slider__track`">
      <view
        :class="`mk-${designId}-range-slider__range`"
        :style="rangeStyle"
      />
      <view
        :class="`mk-${designId}-range-slider__thumb`"
        :style="startThumbStyle"
        role="slider"
        data-thumb="start"
        :aria-label="`${label || 'Range'} minimum`"
        :aria-valuemin="snapshot.min"
        :aria-valuemax="snapshot.end - snapshot.minDistance"
        :aria-valuenow="snapshot.start"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        @tap.stop="handleFocus('start')"
      />
      <view
        :class="`mk-${designId}-range-slider__thumb`"
        :style="endThumbStyle"
        role="slider"
        data-thumb="end"
        :aria-label="`${label || 'Range'} maximum`"
        :aria-valuemin="snapshot.start + snapshot.minDistance"
        :aria-valuemax="snapshot.max"
        :aria-valuenow="snapshot.end"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        @tap.stop="handleFocus('end')"
      />
    </view>

    <view :class="`mk-${designId}-range-slider__controls`">
      <view
        :class="`mk-${designId}-range-slider__step`"
        role="button"
        aria-label="Decrease minimum"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep('start', -snapshot.step)"
      >
        <text>−</text>
      </view>
      <text :class="`mk-${designId}-range-slider__readout`">
        {{ snapshot.start }} – {{ snapshot.end }}
      </text>
      <view
        :class="`mk-${designId}-range-slider__step`"
        role="button"
        aria-label="Increase maximum"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep('end', snapshot.step)"
      >
        <text>+</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpRangeSliderModel,
  type MpRangeDirection,
  type MpRangeSliderSnapshot,
  type MpRangeThumb,
} from '@monok-ui/mp/range-slider';

export interface MkRangeSliderProps {
  /** Zero-DOM dual-thumb RangeSlider SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  minDistance?: number;
  direction?: MpRangeDirection;
  disabled?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkRangeSliderProps>(), {
  designId: 'solid',
  modelValue: () => [20, 80],
  min: 0,
  max: 100,
  step: 1,
  minDistance: 0,
  direction: 'ltr',
  disabled: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: [number, number]): void;
  (e: 'change', value: [number, number]): void;
}>();

const model = createMpRangeSliderModel({
  defaultValue: props.modelValue,
  min: props.min,
  max: props.max,
  step: props.step,
  minDistance: props.minDistance,
  direction: props.direction,
  disabled: props.disabled,
  onValueChange: (val) => {
    emit('update:modelValue', val);
    emit('change', val);
  },
});

const snapshot = ref<MpRangeSliderSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    if (!next) return;
    if (next[0] !== snapshot.value.start) {
      model.setThumb('start', next[0]);
    }
    if (next[1] !== snapshot.value.end) {
      model.setThumb('end', next[1]);
    }
  },
  { deep: true }
);

watch(
  () => props.direction,
  (next) => {
    model.setDirection(next === 'rtl' ? 'rtl' : 'ltr');
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-range-slider__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const rangeStyle = computed(() => ({
  insetInlineStart: `${snapshot.value.startRatio * 100}%`,
  inlineSize: `${Math.max(0, (snapshot.value.endRatio - snapshot.value.startRatio) * 100)}%`,
}));

const startThumbStyle = computed(() => ({
  insetInlineStart: `${snapshot.value.startRatio * 100}%`,
}));

const endThumbStyle = computed(() => ({
  insetInlineStart: `${snapshot.value.endRatio * 100}%`,
}));

function handleFocus(thumb: MpRangeThumb) {
  model.focusThumb(thumb);
}

function handleStep(thumb: MpRangeThumb, delta: number) {
  model.step(delta, thumb);
}
</script>
