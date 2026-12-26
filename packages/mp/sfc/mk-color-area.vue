<template>
  <view
    :class="rootClass"
    data-scope="color-area"
    :data-x="String(snapshot.x)"
    :data-y="String(snapshot.y)"
    :data-dir="snapshot.dir"
    :data-disabled="String(snapshot.disabled)"
  >
    <view
      :class="`mk-${designId}-color-area__surface`"
      :aria-label="label"
    >
      <view
        :class="`mk-${designId}-color-area__thumb`"
        role="slider"
        :aria-valuemin="0"
        :aria-valuemax="1"
        :aria-valuenow="snapshot.x"
        :aria-valuetext="snapshot.ariaValueText"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :style="thumbStyle"
      />
    </view>

    <view :class="`mk-${designId}-color-area__controls`">
      <view
        :class="`mk-${designId}-color-area__btn`"
        role="button"
        aria-label="Decrease X"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleKey('ArrowLeft')"
      >
        <text>←</text>
      </view>
      <view
        :class="`mk-${designId}-color-area__btn`"
        role="button"
        aria-label="Decrease Y"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleKey('ArrowDown')"
      >
        <text>↓</text>
      </view>
      <view
        :class="`mk-${designId}-color-area__btn`"
        role="button"
        aria-label="Increase Y"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleKey('ArrowUp')"
      >
        <text>↑</text>
      </view>
      <view
        :class="`mk-${designId}-color-area__btn`"
        role="button"
        aria-label="Increase X"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleKey('ArrowRight')"
      >
        <text>→</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpColorAreaModel,
  type MpColorAreaDirection,
  type MpColorAreaKey,
  type MpColorAreaPoint,
  type MpColorAreaSnapshot,
} from '@monok-ui/mp/color-area';

export interface MkColorAreaProps {
  /** Zero-DOM 2D ColorArea SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  x?: number;
  y?: number;
  step?: number;
  coarseStep?: number;
  direction?: MpColorAreaDirection;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkColorAreaProps>(), {
  designId: 'solid',
  label: 'Color area',
  x: 0.5,
  y: 0.5,
  step: 0.01,
  coarseStep: 0.1,
  direction: 'ltr',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'change', point: MpColorAreaPoint): void;
}>();

const model = createMpColorAreaModel({
  defaultValue: { x: props.x, y: props.y },
  step: props.step,
  coarseStep: props.coarseStep,
  dir: props.direction,
  disabled: props.disabled,
  onChange: (point) => emit('change', point),
});

const snapshot = ref<MpColorAreaSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => [props.x, props.y] as const,
  ([nextX, nextY]) => {
    if (nextX !== snapshot.value.x || nextY !== snapshot.value.y) {
      model.set(nextX, nextY);
    }
  }
);

watch(
  () => props.direction,
  (next) => {
    model.setDir(next);
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-color-area__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const thumbStyle = computed(() => ({
  insetInlineStart: `${snapshot.value.x * 100}%`,
  insetBlockEnd: `${snapshot.value.y * 100}%`,
}));

function handleKey(action: MpColorAreaKey, shiftKey = false) {
  model.handleKey(action, shiftKey);
}

defineExpose({
  setPoint: (x: number, y: number) => model.set(x, y),
  move: (dx: number, dy: number, coarse?: boolean) => model.move(dx, dy, coarse),
});
</script>
