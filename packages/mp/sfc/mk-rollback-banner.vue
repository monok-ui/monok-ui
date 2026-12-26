<template>
  <view
    :class="rootClass"
    :role="severity === 'critical' ? 'alert' : 'status'"
    data-scope="rollback-banner"
    :data-severity="severity"
  >
    <view :class="`mk-${designId}-rollback-banner__body`">
      <text :class="`mk-${designId}-rollback-banner__title`">{{ title }}</text>
      <text v-if="targetVersion" :class="`mk-${designId}-rollback-banner__version`">
        {{ targetVersion }}
      </text>
      <text v-if="reason" :class="`mk-${designId}-rollback-banner__reason`">{{ reason }}</text>
    </view>

    <view :class="`mk-${designId}-rollback-banner__actions`">
      <view
        v-if="rollbackLabel"
        :class="`mk-${designId}-rollback-banner__action`"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('rollback')"
      >
        <text>{{ rollbackLabel }}</text>
      </view>
      <view
        v-if="dismissible"
        :class="`mk-${designId}-rollback-banner__dismiss`"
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

export type MkRollbackSeverity = 'warning' | 'critical';

export interface MkRollbackBannerProps {
  /** Zero-blur deployment rollback banner SFC template for uni-app easycom. */
  designId?: string;
  title: string;
  targetVersion?: string;
  reason?: string;
  severity?: MkRollbackSeverity;
  rollbackLabel?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkRollbackBannerProps>(), {
  designId: 'solid',
  targetVersion: '',
  reason: '',
  severity: 'warning',
  rollbackLabel: 'Roll back',
  dismissible: false,
  dismissLabel: 'Dismiss',
});

const emit = defineEmits<{
  (e: 'rollback'): void;
  (e: 'dismiss'): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-rollback-banner__root`, `mk-severity-${props.severity}`].join(' ')
);
</script>
