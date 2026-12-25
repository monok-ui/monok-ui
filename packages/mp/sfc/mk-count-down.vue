<template>
  <view :class="`mk-${designId}-countdown__root`" role="timer" aria-live="off">
    <slot
      :days="snapshot.days"
      :hours="snapshot.hours"
      :minutes="snapshot.minutes"
      :seconds="snapshot.seconds"
      :milliseconds="snapshot.milliseconds"
      :formatted="snapshot.formatted"
      :completed="snapshot.completed"
    >
      <text :class="`mk-${designId}-countdown__text`">{{ snapshot.formatted }}</text>
    </slot>
  </view>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { createCountdownModel, type CountdownSnapshot } from '@monok-ui/mp/countdown';

export interface MkCountDownProps {
  designId?: string;
  /** Remaining duration in milliseconds (inspired by Vant 4 `van-count-down`). */
  time: number;
  /** Format string supporting `DD`, `HH`, `mm`, `ss`, `SSS`. */
  format?: string;
  /** Automatically begin ticking on mount. */
  autoStart?: boolean;
  /** Tick cadence in milliseconds. Use `50`–`100` when rendering `SSS`. */
  intervalMs?: number;
  paused?: boolean;
}

const props = withDefaults(defineProps<MkCountDownProps>(), {
  designId: 'solid',
  format: 'HH:mm:ss',
  autoStart: true,
  intervalMs: 1000,
  paused: false,
});

const emit = defineEmits<{
  (e: 'change', snapshot: CountdownSnapshot): void;
  (e: 'finish'): void;
}>();

const model = createCountdownModel({
  durationMs: props.time,
  format: props.format,
  autoStart: props.autoStart && !props.paused,
  onChange: (next) => emit('change', next),
  onFinish: () => {
    stopTimer();
    emit('finish');
  },
});

const snapshot = ref<CountdownSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

let timer: ReturnType<typeof setInterval> | null = null;
let lastTickAt = 0;

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  if (timer !== null || props.paused) return;
  const cadence = Math.max(16, Math.floor(props.intervalMs));
  lastTickAt = Date.now();
  model.start();
  timer = setInterval(() => {
    const now = Date.now();
    const delta = Math.max(0, now - lastTickAt);
    lastTickAt = now;
    model.step(delta);
  }, cadence);
}

watch(
  () => props.time,
  (nextTime) => {
    stopTimer();
    model.reset(nextTime);
    if (props.autoStart && !props.paused && nextTime > 0) {
      startTimer();
    }
  }
);

watch(
  () => props.paused,
  (isPaused) => {
    if (isPaused) {
      stopTimer();
      model.pause();
    } else if (props.autoStart && !snapshot.value.completed) {
      startTimer();
    }
  }
);

if (props.autoStart && !props.paused && props.time > 0) {
  startTimer();
}

onBeforeUnmount(() => {
  stopTimer();
  unsubscribe();
});

defineExpose({
  start: startTimer,
  pause: () => {
    stopTimer();
    model.pause();
  },
  reset: (nextDurationMs?: number) => {
    stopTimer();
    model.reset(nextDurationMs ?? props.time);
  },
});
</script>
