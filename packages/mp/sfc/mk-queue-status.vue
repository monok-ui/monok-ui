<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="queue-status"
    :data-has-failures="safeFailed > 0 ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-queue-status__label`" data-part="label">{{ summaryText }}</text>
    <view :class="`mk-${designId}-queue-status__track`" data-part="track">
      <view
        :class="`mk-${designId}-queue-status__fill`"
        data-part="fill"
        :style="{ inlineSize: `${progressPercent}%` }"
      />
    </view>
    <text
      v-if="safeFailed > 0"
      :class="`mk-${designId}-queue-status__failures`"
      data-part="failures"
    >
      {{ safeFailed }} failed
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkQueueStatusProps {
  /** Zero-blur FIFO workflow queue status summary SFC template for uni-app easycom. */
  designId?: string;
  completed: number;
  total: number;
  failed?: number;
}

const props = withDefaults(defineProps<MkQueueStatusProps>(), {
  designId: 'solid',
  failed: 0,
});

const safeTotal = computed(() =>
  Number.isFinite(props.total) ? Math.max(0, Math.trunc(props.total)) : 0
);

const safeCompleted = computed(() => {
  if (!Number.isFinite(props.completed)) return 0;
  const val = Math.max(0, Math.trunc(props.completed));
  return safeTotal.value > 0 ? Math.min(safeTotal.value, val) : val;
});

const safeFailed = computed(() => {
  if (!Number.isFinite(props.failed)) return 0;
  const val = Math.max(0, Math.trunc(props.failed));
  return safeTotal.value > 0 ? Math.min(safeTotal.value, val) : val;
});

const progressPercent = computed(() => {
  if (safeTotal.value <= 0) return 0;
  return Math.min(100, Math.round((safeCompleted.value / safeTotal.value) * 100));
});

const summaryText = computed(() => {
  const base = `${safeCompleted.value}/${safeTotal.value} completed`;
  return safeFailed.value > 0 ? `${base} · ${safeFailed.value} failed` : base;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-queue-status__root`,
    safeFailed.value > 0 ? 'mk-has-failures' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
