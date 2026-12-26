<script setup lang="ts">
export interface WebhookRetryAttempt {
  attempt: number;
  statusCode: number;
  delayMs: number;
  timestamp: string;
}

const props = defineProps<{
  attempts: readonly WebhookRetryAttempt[];
}>();
</script>

<template>
  <ol data-community="webhook-retry-timeline">
    <li
      v-for="item in props.attempts"
      :key="item.attempt"
      :data-ok="item.statusCode >= 200 && item.statusCode < 300 ? 'true' : 'false'"
    >
      <span data-part="attempt">#{{ item.attempt }}</span>
      <span data-part="status">HTTP {{ item.statusCode }}</span>
      <span data-part="delay">+{{ Math.max(0, Math.round(item.delayMs)) }}ms</span>
      <time data-part="time">{{ item.timestamp }}</time>
    </li>
  </ol>
</template>
