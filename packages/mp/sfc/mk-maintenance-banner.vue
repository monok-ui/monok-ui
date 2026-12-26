<template>
  <view
    :class="rootClass"
    :role="severity === 'critical' ? 'alert' : 'status'"
    data-scope="maintenance-banner"
    :data-severity="severity"
  >
    <view :class="`mk-${designId}-maintenance-banner__body`">
      <text :class="`mk-${designId}-maintenance-banner__title`">{{ title }}</text>
      <text v-if="windowLabel" :class="`mk-${designId}-maintenance-banner__window`">{{ windowLabel }}</text>
      <text v-if="description" :class="`mk-${designId}-maintenance-banner__desc`">{{ description }}</text>
    </view>

    <view :class="`mk-${designId}-maintenance-banner__actions`">
      <view
        v-if="actionLabel"
        :class="`mk-${designId}-maintenance-banner__action`"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('action')"
      >
        <text>{{ actionLabel }}</text>
      </view>
      <view
        v-if="dismissible"
        :class="`mk-${designId}-maintenance-banner__dismiss`"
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

export type MkMaintenanceSeverity = 'scheduled' | 'active' | 'critical';

export interface MkMaintenanceBannerProps {
  /** Zero-blur scheduled maintenance banner SFC template for uni-app easycom. */
  designId?: string;
  title: string;
  windowLabel?: string;
  description?: string;
  severity?: MkMaintenanceSeverity;
  actionLabel?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkMaintenanceBannerProps>(), {
  designId: 'solid',
  windowLabel: '',
  description: '',
  severity: 'scheduled',
  actionLabel: '',
  dismissible: false,
  dismissLabel: 'Dismiss',
});

const emit = defineEmits<{
  (e: 'action'): void;
  (e: 'dismiss'): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-maintenance-banner__root`, `mk-severity-${props.severity}`].join(' ')
);
</script>
