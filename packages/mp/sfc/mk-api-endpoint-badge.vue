<template>
  <view
    :class="rootClass"
    data-scope="api-endpoint-badge"
    :data-method="method"
  >
    <text :class="`mk-${designId}-api-endpoint-badge__method`" data-part="method">
      {{ method }}
    </text>
    <text :class="`mk-${designId}-api-endpoint-badge__path`" data-part="path">
      {{ path }}
    </text>
    <text
      v-if="formattedLatency !== null"
      :class="`mk-${designId}-api-endpoint-badge__latency`"
      data-part="latency"
    >
      {{ formattedLatency }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkApiEndpointMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface MkApiEndpointBadgeProps {
  /** Zero-blur HTTP API endpoint badge SFC template for uni-app easycom. */
  designId?: string;
  method: MkApiEndpointMethod;
  path: string;
  latencyMs?: number;
}

const props = withDefaults(defineProps<MkApiEndpointBadgeProps>(), {
  designId: 'solid',
  latencyMs: undefined,
});

const formattedLatency = computed(() => {
  if (typeof props.latencyMs !== 'number' || !Number.isFinite(props.latencyMs)) {
    return null;
  }
  return `${Math.max(0, Math.round(props.latencyMs))}ms`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-api-endpoint-badge__root`,
    `mk-method-${props.method.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
