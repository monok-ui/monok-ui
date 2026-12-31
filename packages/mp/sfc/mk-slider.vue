<template>
  <view
    :class="part('slider', 'root', { disabled: snapshot.disabled, dragging })"
    role="slider"
    :aria-label="label || ariaLabel"
    :aria-valuemin="snapshot.min"
    :aria-valuemax="snapshot.max"
    :aria-valuenow="snapshot.value"
    :aria-disabled="snapshot.disabled"
  >
    <view v-if="label" :class="part('slider', 'header')">
      <text :class="part('slider', 'label')">{{ label }}</text>
      <text v-if="showValue" :class="part('slider', 'value')">{{ snapshot.value }}</text>
    </view>
    <view
      :id="trackId"
      :class="part('slider', 'track', { dragging })"
      @touchstart="onTouchStart"
      @touchmove.stop.prevent="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
    >
      <view :class="part('slider', 'range')" :style="rangeStyle" />
      <view :class="part('slider', 'thumb', { dragging })" :style="thumbStyle" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { createSliderMachine } from '@monok-ui/core/slider';
import { useMachine, usePart } from './internal/shared';

const part = usePart();
const instance = getCurrentInstance();
const trackId = `mk-slider-${instance?.uid ?? 0}`;

export interface MkSliderProps {
  /** Current slider value. Use with `v-model`. */
  modelValue?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Minimum value. */
  min?: number;
  /** Maximum value. */
  max?: number;
  /** Increment step between values. */
  step?: number;
  /** Visible label above the track. */
  label?: string;
  /** Shows the numeric value beside the label. */
  showValue?: boolean;
  /** Disables interaction. */
  disabled?: boolean;
  /** Accessible name when `label` is omitted. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkSliderProps>(), {
  modelValue: undefined,
  defaultValue: 0,
  min: 0,
  max: 100,
  step: 1,
  label: undefined,
  showValue: false,
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The value changed. Fires while the finger moves. */
  (e: 'update:modelValue', value: number): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: number): void;
  /** The finger was lifted. Fires once per touch, with the final value. */
  (e: 'commit', value: number): void;
}>();

/** Last value sent during this touch. With `v-model` it can come back later than the touch ends. */
let reported: number | null = null;

const { snapshot, send } = useMachine(createSliderMachine, () => ({
  value: props.modelValue,
  defaultValue: props.defaultValue,
  min: props.min,
  max: props.max,
  step: props.step,
  disabled: props.disabled,
  onValueChange: (val: number) => {
    if (val === reported) return;
    reported = val;
    emit('update:modelValue', val);
    emit('change', val);
  },
  onValueCommit: (val: number) => emit('commit', val),
}));

const dragging = ref(false);
/** Place of the track on the screen, once it is known. */
let trackRect: { left: number; width: number } | null = null;

const percent = computed(() => `${(snapshot.value.ratio * 100).toFixed(2)}%`);
const rangeStyle = computed(() => `width: ${percent.value};`);
const thumbStyle = computed(() => `left: ${percent.value};`);

function measure(done?: () => void) {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${trackId}`)
    .boundingClientRect((res) => {
      const box = res as { left: number; width: number } | null;
      if (box && box.width > 0) trackRect = box;
      done?.();
    })
    .exec();
}

function setFromClientX(clientX: number, commit = false) {
  if (!trackRect) return;
  const ratio = Math.min(1, Math.max(0, (clientX - trackRect.left) / trackRect.width));
  const raw = snapshot.value.min + ratio * (snapshot.value.max - snapshot.value.min);
  send({ type: 'SET', value: raw, commit });
}

function getTouch(event: TouchEvent): { clientX: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  if (props.disabled) return;
  const touch = getTouch(event);
  if (!touch) return;
  dragging.value = true;
  reported = null;
  measure(() => setFromClientX(touch.clientX));
}

function onTouchMove(event: TouchEvent) {
  if (props.disabled || !dragging.value) return;
  const touch = getTouch(event);
  if (touch) setFromClientX(touch.clientX);
}

function onTouchEnd(event: TouchEvent) {
  dragging.value = false;
  const touch = getTouch(event);
  if (props.disabled || !touch) return;
  // A quick tap ends before the track is measured.
  measure(() => setFromClientX(touch.clientX, true));
}
</script>
