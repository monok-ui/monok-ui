<template>
  <view
    :class="rootClass"
    role="list"
    data-scope="webhook-retry-timeline"
    :data-count="attempts.length"
  >
    <view
      v-for="item in attempts"
      :key="item.attempt"
      role="listitem"
      :class="`mk-${designId}-webhook-retry-timeline__item`"
      data-part="item"
      :data-ok="isOk(item.statusCode) ? 'true' : 'false'"
    >
      <text :class="`mk-${designId}-webhook-retry-timeline__attempt`" data-part="attempt">
        #{{ item.attempt }}
      </text>
      <text :class="`mk-${designId}-webhook-retry-timeline__status`" data-part="status">
        HTTP {{ item.statusCode }}
      </text>
      <text :class="`mk-${designId}-webhook-retry-timeline__delay`" data-part="delay">
        +{{ formatDelayMs(item.delayMs) }}ms
      </text>
      <text :class="`mk-${designId}-webhook-retry-timeline__time`" data-part="time">
        {{ item.timestamp }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkWebhookRetryAttempt {
  attempt: number;
  statusCode: number;
  delayMs: number;
  timestamp: string;
}

export interface MkWebhookRetryTimelineProps {
  /** Zero-blur webhook delivery retry timeline SFC template for uni-app easycom. */
  designId?: string;
  attempts: readonly MkWebhookRetryAttempt[];
}

const props = withDefaults(defineProps<MkWebhookRetryTimelineProps>(), {
  designId: 'solid',
});

function isOk(statusCode: number): boolean {
  return Number.isFinite(statusCode) && statusCode >= 200 && statusCode < 300;
}

function formatDelayMs(raw: number): number {
  return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
}

const rootClass = computed(() => `mk-${props.designId}-webhook-retry-timeline__root`);
</script>
