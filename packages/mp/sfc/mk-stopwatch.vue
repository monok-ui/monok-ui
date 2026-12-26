<template>
  <view
    :class="rootClass"
    data-scope="stopwatch"
    :data-state="snapshot.running ? 'running' : 'paused'"
    :data-disabled="String(disabled)"
  >
    <text
      :class="`mk-${designId}-stopwatch__display`"
      role="timer"
      :aria-label="label || 'Stopwatch'"
      aria-live="off"
    >
      {{ snapshot.formatted }}
    </text>

    <view :class="`mk-${designId}-stopwatch__controls`">
      <view
        :class="`mk-${designId}-stopwatch__btn`"
        role="button"
        :aria-pressed="String(snapshot.running)"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggle"
      >
        <text>{{ snapshot.running ? pauseLabel : startLabel }}</text>
      </view>

      <view
        :class="`mk-${designId}-stopwatch__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleLap"
      >
        <text>{{ lapLabel }}</text>
      </view>

      <view
        :class="`mk-${designId}-stopwatch__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleReset"
      >
        <text>{{ resetLabel }}</text>
      </view>
    </view>

    <view v-if="snapshot.laps.length > 0" :class="`mk-${designId}-stopwatch__laps`">
      <view
        v-for="entry in snapshot.laps"
        :key="entry.index"
        :class="`mk-${designId}-stopwatch__lap-row`"
      >
        <text :class="`mk-${designId}-stopwatch__lap-index`">#{{ entry.index }}</text>
        <text :class="`mk-${designId}-stopwatch__lap-total`">{{ entry.formattedTotal }}</text>
        <text :class="`mk-${designId}-stopwatch__lap-delta`">+{{ entry.formattedDelta }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import {
  createMpStopwatchModel,
  type MpStopwatchLap,
  type MpStopwatchSnapshot,
} from '@monok-ui/mp/stopwatch';

export interface MkStopwatchProps {
  /** Zero-DOM stopwatch SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  initialElapsedMs?: number;
  maxLaps?: number;
  intervalMs?: number;
  disabled?: boolean;
  startLabel?: string;
  pauseLabel?: string;
  lapLabel?: string;
  resetLabel?: string;
}

const props = withDefaults(defineProps<MkStopwatchProps>(), {
  designId: 'solid',
  label: 'Stopwatch',
  initialElapsedMs: 0,
  maxLaps: 20,
  intervalMs: 50,
  disabled: false,
  startLabel: 'Start',
  pauseLabel: 'Pause',
  lapLabel: 'Lap',
  resetLabel: 'Reset',
});

const emit = defineEmits<{
  (e: 'change', snapshot: MpStopwatchSnapshot): void;
  (e: 'lap', entry: MpStopwatchLap): void;
}>();

const model = createMpStopwatchModel({
  initialElapsedMs: props.initialElapsedMs,
  maxLaps: props.maxLaps,
  onChange: (snap) => emit('change', snap),
  onLap: (entry) => emit('lap', entry),
});

const snapshot = ref<MpStopwatchSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

let timerId: ReturnType<typeof setInterval> | null = null;
let lastTickAt = 0;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  lastTickAt = Date.now();
  const safeInterval = Math.max(16, Math.floor(props.intervalMs || 50));
  timerId = setInterval(() => {
    const now = Date.now();
    const delta = Math.max(0, now - lastTickAt);
    lastTickAt = now;
    model.step(delta);
  }, safeInterval);
}

onBeforeUnmount(() => {
  stopTimer();
  unsubscribe();
});

const rootClass = computed(() =>
  [`mk-${props.designId}-stopwatch__root`, props.disabled ? 'mk-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function handleToggle() {
  if (props.disabled) return;
  const nowRunning = model.toggle();
  if (nowRunning) startTimer();
  else stopTimer();
}

function handleLap() {
  if (props.disabled) return;
  model.lap();
}

function handleReset() {
  if (props.disabled) return;
  stopTimer();
  model.reset();
}
</script>
