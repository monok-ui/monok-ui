<template>
  <view
    :class="rootClass"
    role="status"
    aria-live="polite"
    :data-status="status"
  >
    <view :class="`mk-${designId}-pull-hint__icon`" aria-hidden="true">
      <slot :status="status" :progress="clampedProgress">
        <text :class="`mk-${designId}-pull-hint__glyph`">{{ iconGlyph }}</text>
      </slot>
    </view>
    <text :class="`mk-${designId}-pull-hint__label`">{{ labelText }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkPullHintStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done';

export interface MkPullHintProps {
  /** Pull-to-refresh status hint SFC template for uni-app easycom. */
  designId?: string;
  status?: MkPullHintStatus;
  /** Normalized pull distance from 0 to 1. */
  progress?: number;
  idleLabel?: string;
  pullingLabel?: string;
  readyLabel?: string;
  refreshingLabel?: string;
  doneLabel?: string;
}

const props = withDefaults(defineProps<MkPullHintProps>(), {
  designId: 'solid',
  status: 'idle',
  progress: 0,
  idleLabel: 'Pull down to refresh',
  pullingLabel: 'Keep pulling to refresh',
  readyLabel: 'Release to refresh',
  refreshingLabel: 'Refreshing...',
  doneLabel: 'Updated',
});

const clampedProgress = computed(() =>
  Number.isFinite(props.progress) ? Math.max(0, Math.min(1, props.progress)) : 0
);

const rootClass = computed(() =>
  [`mk-${props.designId}-pull-hint__root`, `mk-status-${props.status}`].join(' ')
);

const iconGlyph = computed(() => {
  if (props.status === 'ready') return '↑';
  if (props.status === 'refreshing') return '↻';
  if (props.status === 'done') return '✓';
  return '↓';
});

const labelText = computed(() => {
  if (props.status === 'pulling') return props.pullingLabel;
  if (props.status === 'ready') return props.readyLabel;
  if (props.status === 'refreshing') return props.refreshingLabel;
  if (props.status === 'done') return props.doneLabel;
  return props.idleLabel;
});
</script>
