<template>
  <view
    :class="part('pull-to-refresh', 'root', { phase: snapshot.phase, disabled })"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
  >
    <view
      :class="part('pull-to-refresh', 'indicator', { phase: snapshot.phase })"
      :style="indicatorStyle"
      aria-hidden="true"
    >
      <view :class="part('spinner', 'root', { spinning: snapshot.refreshing })" />
    </view>
    <view
      :class="part('pull-to-refresh', 'refresh-button')"
      role="button"
      :aria-label="theme.messages.refresh"
      :aria-disabled="disabled || snapshot.refreshing"
      @tap="triggerRefresh"
    >
      {{ theme.messages.refresh }}
    </view>
    <scroll-view
      scroll-y
      :class="part('pull-to-refresh', 'content', { phase: snapshot.phase, dragging: pulling })"
      :style="contentStyle"
      @scroll="onScroll"
    >
      <slot />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue';
import { createPullRefreshMachine, type PullRefreshSnapshot } from '@monok-ui/core/pull-refresh';
import { PTR_MAX_PULL, PTR_TRIGGER_DISTANCE, applyPullResistance } from '@monok-ui/core/touch';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkPullToRefreshProps {
  /** Async callback invoked when a pull crosses the threshold or refresh is tapped. */
  onRefresh: () => void | Promise<void>;
  /** Disables pulling and the refresh button. */
  disabled?: boolean;
  /** Height of the inner scroll-view container. */
  height?: string;
}

/** @slot default - Content that can be pulled down. It scrolls inside the control, so set `height`. */
const props = withDefaults(defineProps<MkPullToRefreshProps>(), {
  disabled: false,
  height: '320px',
});

let seq = 0;
let alive = true;
let scrollTop = 0;
let startX = 0;
let startY = 0;
let axis: 'pending' | 'vertical' | 'horizontal' = 'pending';
const pulling = ref(false);

const runRefresh = async () => {
  const current = ++seq;
  try {
    await props.onRefresh();
  } finally {
    if (alive && current === seq) {
      machine.send({ type: 'RESOLVE' });
      machine.send({ type: 'RESET' });
    }
  }
};

const machine = createPullRefreshMachine({
  thresholdPx: PTR_TRIGGER_DISTANCE,
  maxPullPx: PTR_MAX_PULL,
  damping: 1,
  disabled: props.disabled,
  onRefresh: () => {
    void runRefresh();
  },
});

const snapshot = ref<PullRefreshSnapshot>(machine.getSnapshot());
const stop = machine.subscribe((next) => {
  snapshot.value = next;
});
watch(
  () => props.disabled,
  (disabled) => machine.patchProps({ disabled })
);
onScopeDispose(() => {
  alive = false;
  seq += 1;
  stop();
  machine.destroy();
});

const indicatorStyle = computed(
  () => `--mk-ptr-progress: ${snapshot.value.progress.toFixed(3)};`
);
const contentStyle = computed(() => {
  const dist = snapshot.value.distancePx;
  const tx = pulling.value ? 'transition: none;' : '';
  return `height: ${props.height}; transform: translate3d(0, ${dist.toFixed(1)}px, 0); ${tx}`;
});

function onScroll(event: { detail?: { scrollTop?: number } }) {
  scrollTop = event.detail?.scrollTop ?? 0;
}

function triggerRefresh() {
  if (props.disabled || snapshot.value.refreshing) return;
  machine.send({ type: 'PULL', rawDistancePx: PTR_TRIGGER_DISTANCE });
  machine.send({ type: 'RELEASE' });
}

function getTouch(event: TouchEvent): { clientX: number; clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  if (props.disabled || snapshot.value.refreshing || scrollTop > 1) return;
  const touch = getTouch(event);
  if (!touch) return;
  startX = touch.clientX;
  startY = touch.clientY;
  axis = 'pending';
  pulling.value = false;
}

function onTouchMove(event: TouchEvent) {
  if (props.disabled || snapshot.value.refreshing || axis === 'horizontal') return;
  const touch = getTouch(event);
  if (!touch) return;
  const dx = touch.clientX - startX;
  const dy = touch.clientY - startY;
  if (axis === 'pending') {
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    if (Math.abs(dx) > Math.abs(dy) || dy <= 0 || scrollTop > 1) {
      axis = 'horizontal';
      return;
    }
    axis = 'vertical';
    pulling.value = true;
  }
  if (dy <= 0) {
    pulling.value = false;
    machine.send({ type: 'RESET' });
    return;
  }
  machine.send({ type: 'PULL', rawDistancePx: applyPullResistance(dy) });
}

function onTouchEnd() {
  const wasPulling = pulling.value;
  pulling.value = false;
  axis = 'pending';
  if (wasPulling) machine.send({ type: 'RELEASE' });
}

function onTouchCancel() {
  const wasPulling = pulling.value;
  pulling.value = false;
  axis = 'pending';
  if (wasPulling) machine.send({ type: 'RESET' });
}
</script>
