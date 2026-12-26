<template>
  <view
    v-if="visible"
    :class="rootClass"
    :role="offline ? 'alert' : 'status'"
    :aria-live="offline ? 'assertive' : 'polite'"
    data-scope="offline-banner"
    :data-status="statusAttr"
  >
    <view :class="`mk-${designId}-offline-banner__content`">
      <text :class="`mk-${designId}-offline-banner__title`">{{ resolvedTitle }}</text>
      <text v-if="message" :class="`mk-${designId}-offline-banner__message`">{{ message }}</text>
      <text v-if="lastSyncedAt" :class="`mk-${designId}-offline-banner__meta`">
        {{ lastSyncedAt }}
      </text>
    </view>

    <view :class="`mk-${designId}-offline-banner__actions`">
      <view
        v-if="offline && retryLabel"
        :class="`mk-${designId}-offline-banner__retry`"
        role="button"
        :aria-disabled="reconnecting ? 'true' : undefined"
        :hover-class="reconnecting ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRetry"
      >
        <text>{{ reconnecting ? reconnectingLabel : retryLabel }}</text>
      </view>

      <view
        v-if="dismissible"
        :class="`mk-${designId}-offline-banner__dismiss`"
        role="button"
        :aria-label="dismissLabel"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleDismiss"
      >
        <text aria-hidden="true">×</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkOfflineBannerProps {
  /** Zero-blur offline/reconnecting connectivity banner SFC template for uni-app easycom. */
  designId?: string;
  offline?: boolean;
  reconnecting?: boolean;
  title?: string;
  message?: string;
  lastSyncedAt?: string;
  retryLabel?: string;
  reconnectingLabel?: string;
  onlineLabel?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkOfflineBannerProps>(), {
  designId: 'solid',
  offline: true,
  reconnecting: false,
  title: '',
  message: '',
  lastSyncedAt: '',
  retryLabel: 'Retry',
  reconnectingLabel: 'Reconnecting…',
  onlineLabel: 'Back online',
  dismissible: false,
  dismissLabel: 'Dismiss connectivity notice',
});

const emit = defineEmits<{
  (e: 'retry'): void;
  (e: 'dismiss'): void;
}>();

const dismissed = ref(false);

const visible = computed(() => !dismissed.value && (props.offline || props.reconnecting || Boolean(props.onlineLabel)));

const statusAttr = computed(() => {
  if (props.reconnecting) return 'reconnecting';
  return props.offline ? 'offline' : 'online';
});

const resolvedTitle = computed(() => {
  if (props.title) return props.title;
  if (props.reconnecting) return props.reconnectingLabel;
  return props.offline ? 'You are offline' : props.onlineLabel;
});

const rootClass = computed(() =>
  [`mk-${props.designId}-offline-banner__root`, `mk-status-${statusAttr.value}`].join(' ')
);

function handleRetry() {
  if (props.reconnecting) return;
  emit('retry');
}

function handleDismiss() {
  dismissed.value = true;
  emit('dismiss');
}
</script>
