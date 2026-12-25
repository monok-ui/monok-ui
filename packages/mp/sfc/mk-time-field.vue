<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label || 'Time'"
    data-scope="time-field"
    :data-disabled="String(snapshot.disabled)"
    :data-dir="snapshot.direction"
    :data-value="snapshot.value"
  >
    <template v-for="(seg, idx) in snapshot.segments" :key="seg">
      <view
        :class="segmentClass(seg)"
        role="spinbutton"
        :aria-label="segmentLabel(seg)"
        :aria-valuemin="0"
        :aria-valuemax="seg === 'hour' ? 23 : 59"
        :aria-valuenow="segmentValue(seg)"
        :aria-valuetext="formatSegment(seg)"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :data-segment="seg"
        :data-active="String(snapshot.activeSegment === seg)"
        @tap="handleFocus(seg)"
      >
        <text>{{ formatSegment(seg) }}</text>
      </view>
      <text
        v-if="idx < snapshot.segments.length - 1"
        :class="`mk-${designId}-time-field__separator`"
        aria-hidden="true"
      >
        :
      </text>
    </template>

    <view v-if="showControls && !snapshot.disabled" :class="`mk-${designId}-time-field__controls`">
      <view
        :class="`mk-${designId}-time-field__step`"
        role="button"
        aria-label="Decrement active segment"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(-1)"
      >
        <text>−</text>
      </view>
      <view
        :class="`mk-${designId}-time-field__step`"
        role="button"
        aria-label="Increment active segment"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleStep(1)"
      >
        <text>+</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpTimeFieldModel,
  type MpTimeDirection,
  type MpTimeFieldSnapshot,
  type MpTimeSegment,
} from '@monok-ui/mp/time-field';

export interface MkTimeFieldProps {
  /** Zero-DOM segmented TimeField SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  includeSeconds?: boolean;
  direction?: MpTimeDirection;
  disabled?: boolean;
  label?: string;
  showControls?: boolean;
}

const props = withDefaults(defineProps<MkTimeFieldProps>(), {
  designId: 'solid',
  modelValue: '09:00',
  includeSeconds: false,
  direction: 'ltr',
  disabled: false,
  label: '',
  showControls: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', snapshot: MpTimeFieldSnapshot): void;
}>();

const model = createMpTimeFieldModel({
  defaultValue: props.modelValue,
  includeSeconds: props.includeSeconds,
  direction: props.direction,
  disabled: props.disabled,
  onChange: (value, nextSnap) => {
    emit('update:modelValue', value);
    emit('change', nextSnap);
  },
});

const snapshot = ref<MpTimeFieldSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    if (next && next !== snapshot.value.value) {
      model.setValue(next);
    }
  }
);

watch(
  () => props.includeSeconds,
  (next) => {
    model.setIncludeSeconds(Boolean(next));
  }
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
    `mk-${props.designId}-time-field__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function segmentClass(seg: MpTimeSegment): string {
  return [
    `mk-${props.designId}-time-field__segment`,
    snapshot.value.activeSegment === seg ? 'mk-segment-active' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function segmentLabel(seg: MpTimeSegment): string {
  if (seg === 'hour') return 'Hour';
  if (seg === 'minute') return 'Minute';
  return 'Second';
}

function segmentValue(seg: MpTimeSegment): number {
  if (seg === 'hour') return snapshot.value.hour;
  if (seg === 'minute') return snapshot.value.minute;
  return snapshot.value.second;
}

function formatSegment(seg: MpTimeSegment): string {
  return String(segmentValue(seg)).padStart(2, '0');
}

function handleFocus(seg: MpTimeSegment) {
  model.focusSegment(seg);
}

function handleStep(delta: -1 | 1) {
  model.step(delta);
}
</script>
