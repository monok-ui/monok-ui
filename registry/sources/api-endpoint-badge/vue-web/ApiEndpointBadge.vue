<script setup lang="ts">
const props = defineProps<{
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  latencyMs?: number;
}>();
</script>

<template>
  <div data-community="api-endpoint-badge" :data-method="props.method">
    <span data-part="method">{{ props.method }}</span>
    <code data-part="path">{{ props.path }}</code>
    <span v-if="typeof props.latencyMs === 'number' && Number.isFinite(props.latencyMs)" data-part="latency">
      {{ Math.max(0, Math.round(props.latencyMs)) }}ms
    </span>
  </div>
</template>
