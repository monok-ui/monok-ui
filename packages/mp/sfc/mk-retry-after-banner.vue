<template>
  <view
    :class="rootClass"
    role="status"
    aria-live="polite"
    data-scope="retry-after-banner"
    :data-valid="parsedMs !== null ? 'true' : 'false'"
    :data-delay-ms="parsedMs !== null ? parsedMs : undefined"
  >
    <view :class="`mk-${designId}-retry-after-banner__body`" data-part="body">
      <text :class="`mk-${designId}-retry-after-banner__title`" data-part="title">{{ title }}</text>
      <text :class="`mk-${designId}-retry-after-banner__detail`" data-part="detail">
        {{ detailText }}
      </text>
    </view>

    <view :class="`mk-${designId}-retry-after-banner__actions`" data-part="actions">
      <view
        v-if="retryLabel"
        :class="`mk-${designId}-retry-after-banner__retry`"
        data-part="retry"
        role="button"
        :aria-label="retryLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('retry', parsedMs)"
      >
        <text>{{ retryLabel }}</text>
      </view>
      <view
        v-if="dismissible"
        :class="`mk-${designId}-retry-after-banner__dismiss`"
        data-part="dismiss"
        role="button"
        :aria-label="dismissLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('dismiss')"
      >
        <text>{{ dismissLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkRetryAfterBannerProps {
  /** Zero-blur RFC 9110 Retry-After rate-limit banner SFC template for uni-app easycom. */
  designId?: string;
  retryAfter?: string | null;
  nowEpochMs?: number;
  maxMs?: number;
  title?: string;
  retryLabel?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkRetryAfterBannerProps>(), {
  designId: 'solid',
  retryAfter: '',
  nowEpochMs: undefined,
  maxMs: 86_400_000,
  title: 'Rate limit reached',
  retryLabel: 'Retry',
  dismissible: false,
  dismissLabel: 'Dismiss',
});

const emit = defineEmits<{
  (e: 'retry', delayMs: number | null): void;
  (e: 'dismiss'): void;
}>();

const DIGITS_RE = /^\d+$/;
const NUMERIC_TRAP_RE = /^[+-]?\d+(?:\.\d+)?$/;

const parsedMs = computed<number | null>(() => {
  const raw = props.retryAfter;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const maxMs = Number.isFinite(props.maxMs) && props.maxMs >= 0 ? Math.floor(props.maxMs) : 86_400_000;
  if (DIGITS_RE.test(trimmed)) {
    const sec = Number(trimmed);
    if (!Number.isFinite(sec)) return maxMs;
    return Math.min(maxMs, Math.max(0, Math.round(sec * 1000)));
  }
  // Guard against V8 Date.parse('-5') returning year 2001 instead of NaN.
  if (NUMERIC_TRAP_RE.test(trimmed)) return null;
  const targetMs = Date.parse(trimmed);
  if (!Number.isFinite(targetMs)) return null;
  const nowMs =
    props.nowEpochMs !== undefined && Number.isFinite(props.nowEpochMs)
      ? props.nowEpochMs
      : Date.now();
  return Math.min(maxMs, Math.max(0, Math.round(targetMs - nowMs)));
});

const detailText = computed(() => {
  if (parsedMs.value === null) return 'Please wait before trying again.';
  if (parsedMs.value === 0) return 'You can retry now.';
  const secs = Math.ceil(parsedMs.value / 1000);
  if (secs < 60) return `Retry available in ${secs}s.`;
  const mins = Math.ceil(secs / 60);
  return `Retry available in ${mins}m.`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-retry-after-banner__root`,
    parsedMs.value === 0 ? 'mk-ready' : '',
    parsedMs.value === null ? 'mk-unknown' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
