<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${device} ${location}`"
    data-scope="session-device-row"
    :data-current="isCurrent ? 'true' : undefined"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-session-device-row__main`">
      <text :class="`mk-${designId}-session-device-row__device`">
        {{ deviceLabel }}
      </text>
      <view :class="`mk-${designId}-session-device-row__meta`">
        <text>{{ location }}</text>
        <text>{{ lastActive }}</text>
      </view>
    </view>

    <view :class="`mk-${designId}-session-device-row__actions`">
      <text v-if="isCurrent" :class="`mk-${designId}-session-device-row__badge`">
        {{ currentLabel }}
      </text>
      <view
        v-else
        :class="`mk-${designId}-session-device-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleSignOut"
      >
        <text>{{ signOutLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkSessionDeviceRowProps {
  /** Zero-blur active login session device row SFC template for uni-app easycom. */
  designId?: string;
  device: string;
  browser?: string;
  location: string;
  lastActive: string;
  isCurrent?: boolean;
  currentLabel?: string;
  signOutLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkSessionDeviceRowProps>(), {
  designId: 'solid',
  browser: '',
  isCurrent: false,
  currentLabel: 'Current',
  signOutLabel: 'Sign out',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'sign-out'): void;
}>();

const deviceLabel = computed(() =>
  props.browser ? `${props.device} · ${props.browser}` : props.device
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-session-device-row__root`,
    props.isCurrent ? 'mk-current' : '',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSignOut() {
  if (props.disabled || props.isCurrent) return;
  emit('sign-out');
}
</script>
