<template>
  <text
    :class="`mk-${designId}-relative-time__root`"
    :aria-label="accessibleLabel"
  >
    {{ formatted }}
  </text>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  formatMpRelativeTime,
  type MpRelativeTimeLocale,
} from '@monok-ui/mp/relative-time';

export interface MkRelativeTimeProps {
  /** Runtime-safe relative timestamp SFC template for uni-app easycom (no Intl requirement). */
  designId?: string;
  value: number | Date;
  now?: number | Date;
  locale?: MpRelativeTimeLocale;
  formatStyle?: 'long' | 'short' | 'narrow';
  numeric?: 'always' | 'auto';
  /** Auto-refresh interval in ms when `now` is not pinned (`0` disables timer). */
  updateIntervalMs?: number;
  fallbackValue?: string;
}

const props = withDefaults(defineProps<MkRelativeTimeProps>(), {
  designId: 'solid',
  locale: 'en-US',
  formatStyle: 'long',
  numeric: 'auto',
  updateIntervalMs: 0,
  fallbackValue: '—',
});

const currentNow = ref<number>(Date.now());
let timer: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  stopTimer();
  if (props.now !== undefined) return;
  const interval = Math.floor(props.updateIntervalMs);
  if (!Number.isFinite(interval) || interval < 1000) return;
  currentNow.value = Date.now();
  timer = setInterval(() => {
    currentNow.value = Date.now();
  }, interval);
}

watch(
  () => [props.now, props.updateIntervalMs] as const,
  () => startTimer(),
  { immediate: true }
);

onBeforeUnmount(() => {
  stopTimer();
});

const formatted = computed(() =>
  formatMpRelativeTime(props.value, {
    now: props.now ?? currentNow.value,
    locale: props.locale,
    style: props.formatStyle,
    numeric: props.numeric,
    fallbackValue: props.fallbackValue,
  })
);

const accessibleLabel = computed(() => {
  const ms = props.value instanceof Date ? props.value.getTime() : props.value;
  if (!Number.isFinite(ms)) return formatted.value;
  return `${formatted.value}`;
});
</script>
