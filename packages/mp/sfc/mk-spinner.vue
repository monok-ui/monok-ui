<template>
  <view
    v-if="snap.visible"
    :class="rootClass"
    :role="snap.role"
    :aria-live="snap.ariaLive"
    :aria-label="snap.label"
    data-scope="spinner"
    :data-phase="snap.phase"
    :data-reduced-motion="snap.reducedMotion ? 'true' : 'false'"
  >
    <view :class="`mk-${designId}-spinner__indicator`" data-part="indicator" aria-hidden="true" />
    <text v-if="showLabel" :class="`mk-${designId}-spinner__label`" data-part="label">
      {{ snap.label }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { createMpSpinnerModel, type MpSpinnerSnapshot } from '@monok-ui/mp/spinner';

export type MkSpinnerSize = 'sm' | 'md' | 'lg';
export type MkSpinnerTone = 'default' | 'accent' | 'inverted';

export interface MkSpinnerProps {
  /** Zero-blur delayed spinner SFC template for uni-app easycom. */
  designId?: string;
  loading?: boolean;
  delayMs?: number;
  label?: string;
  showLabel?: boolean;
  reducedMotion?: boolean;
  size?: MkSpinnerSize;
  tone?: MkSpinnerTone;
}

const props = withDefaults(defineProps<MkSpinnerProps>(), {
  designId: 'solid',
  loading: false,
  delayMs: 0,
  label: 'Loading',
  showLabel: false,
  reducedMotion: false,
  size: 'md',
  tone: 'default',
});

const model = createMpSpinnerModel({
  loading: props.loading,
  delayMs: props.delayMs,
  label: props.label,
  reducedMotion: props.reducedMotion,
});

const snap = ref<MpSpinnerSnapshot>(model.getSnapshot());
let timerId: ReturnType<typeof setTimeout> | null = null;

function clearDelayTimer() {
  if (timerId !== null) {
    clearTimeout(timerId);
    timerId = null;
  }
}

const unsub = model.subscribe((next) => {
  snap.value = next;
});

function syncLoading(loading: boolean, delayMs: number) {
  clearDelayTimer();
  const seq = model.setLoading(loading, delayMs);
  const current = model.getSnapshot();
  if (current.phase === 'waiting' && current.remainingDelayMs > 0) {
    timerId = setTimeout(() => {
      timerId = null;
      model.fireDelayTimer(seq);
    }, current.remainingDelayMs);
  }
}

watch(
  () => [props.loading, props.delayMs] as const,
  ([loading, delayMs]) => {
    syncLoading(loading, delayMs);
  },
  { immediate: true }
);

watch(
  () => props.label,
  (next) => model.setLabel(next)
);

watch(
  () => props.reducedMotion,
  (next) => model.setReducedMotion(next)
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-spinner__root`,
    `mk-size-${props.size}`,
    `mk-tone-${props.tone}`,
    snap.value.reducedMotion ? 'mk-reduced-motion' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

onBeforeUnmount(() => {
  clearDelayTimer();
  unsub();
  model.reset();
});
</script>
