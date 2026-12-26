<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="`${eventName} delivery ${status}`"
    data-scope="webhook-delivery-row"
    :data-status="status"
  >
    <view :class="`mk-${designId}-webhook-delivery-row__main`">
      <view :class="`mk-${designId}-webhook-delivery-row__head`">
        <text :class="`mk-${designId}-webhook-delivery-row__status`">{{ statusLabel }}</text>
        <text :class="`mk-${designId}-webhook-delivery-row__event`">{{ eventName }}</text>
        <text v-if="statusCode > 0" :class="`mk-${designId}-webhook-delivery-row__code`">
          HTTP {{ statusCode }}
        </text>
      </view>

      <text :class="`mk-${designId}-webhook-delivery-row__endpoint`">{{ endpoint }}</text>

      <view :class="`mk-${designId}-webhook-delivery-row__meta`">
        <text v-if="timestamp">{{ timestamp }}</text>
        <text v-if="latencyMs >= 0">{{ latencyMs }}ms</text>
        <text v-if="attempt > 0">Attempt {{ attempt }}</text>
      </view>
    </view>

    <view :class="`mk-${designId}-webhook-delivery-row__actions`">
      <view
        v-if="showInspect"
        :class="`mk-${designId}-webhook-delivery-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleInspect"
      >
        <text>{{ inspectLabel }}</text>
      </view>

      <view
        v-if="showRetry && status !== 'pending'"
        :class="`mk-${designId}-webhook-delivery-row__btn`"
        role="button"
        :aria-disabled="disabled || retrying ? 'true' : undefined"
        :hover-class="disabled || retrying ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRetry"
      >
        <text>{{ retrying ? retryingLabel : retryLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkWebhookDeliveryStatus = 'delivered' | 'failed' | 'pending' | 'retrying';

export interface MkWebhookDeliveryRowProps {
  /** Zero-blur webhook delivery attempt row SFC template for uni-app easycom. */
  designId?: string;
  deliveryId?: string;
  eventName: string;
  endpoint: string;
  status?: MkWebhookDeliveryStatus;
  statusCode?: number;
  latencyMs?: number;
  attempt?: number;
  timestamp?: string;
  showRetry?: boolean;
  showInspect?: boolean;
  retrying?: boolean;
  disabled?: boolean;
  retryLabel?: string;
  retryingLabel?: string;
  inspectLabel?: string;
}

const props = withDefaults(defineProps<MkWebhookDeliveryRowProps>(), {
  designId: 'solid',
  deliveryId: '',
  status: 'delivered',
  statusCode: 0,
  latencyMs: -1,
  attempt: 1,
  timestamp: '',
  showRetry: true,
  showInspect: true,
  retrying: false,
  disabled: false,
  retryLabel: 'Retry',
  retryingLabel: 'Retrying…',
  inspectLabel: 'Inspect',
});

const emit = defineEmits<{
  (e: 'retry', deliveryId: string): void;
  (e: 'inspect', deliveryId: string): void;
}>();

const statusLabel = computed(() => {
  if (props.status === 'delivered') return 'Delivered';
  if (props.status === 'failed') return 'Failed';
  if (props.status === 'retrying') return 'Retrying';
  return 'Pending';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-webhook-delivery-row__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleRetry() {
  if (props.disabled || props.retrying) return;
  emit('retry', props.deliveryId);
}

function handleInspect() {
  if (props.disabled) return;
  emit('inspect', props.deliveryId);
}
</script>
