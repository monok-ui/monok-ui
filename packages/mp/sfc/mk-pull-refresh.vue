<template>
  <view
    :class="rootClass"
    :data-phase="resolvedPhase"
    :data-refreshing="String(isRefreshing)"
  >
    <view
      :class="`mk-${designId}-pull-refresh__indicator`"
      role="status"
      aria-live="polite"
    >
      <slot name="indicator" :phase="resolvedPhase" :progress="clampedProgress">
        <text :class="`mk-${designId}-pull-refresh__glyph`" aria-hidden="true">
          {{ glyph }}
        </text>
        <text :class="`mk-${designId}-pull-refresh__label`">
          {{ phaseLabel }}
        </text>
      </slot>
    </view>
    <view
      :class="`mk-${designId}-pull-refresh__body`"
      :style="bodyStyle"
    >
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkPullRefreshPhase = 'idle' | 'pulling' | 'armed' | 'refreshing' | 'done';

export interface MkPullRefreshProps {
  /** Pull-to-refresh container & status indicator SFC template for uni-app easycom. */
  designId?: string;
  phase?: MkPullRefreshPhase;
  refreshing?: boolean;
  distancePx?: number;
  thresholdPx?: number;
  disabled?: boolean;
  idleLabel?: string;
  pullingLabel?: string;
  armedLabel?: string;
  refreshingLabel?: string;
  doneLabel?: string;
}

const props = withDefaults(defineProps<MkPullRefreshProps>(), {
  designId: 'solid',
  phase: 'idle',
  refreshing: false,
  distancePx: 0,
  thresholdPx: 64,
  disabled: false,
  idleLabel: 'Pull down to refresh',
  pullingLabel: 'Keep pulling',
  armedLabel: 'Release to refresh',
  refreshingLabel: 'Refreshing...',
  doneLabel: 'Updated',
});

const safeThreshold = computed(() =>
  Number.isFinite(props.thresholdPx) ? Math.max(16, props.thresholdPx) : 64
);

const safeDistance = computed(() =>
  Number.isFinite(props.distancePx) ? Math.max(0, props.distancePx) : 0
);

const clampedProgress = computed(() =>
  Math.min(1, Math.max(0, safeDistance.value / safeThreshold.value))
);

const isRefreshing = computed(() => props.refreshing || props.phase === 'refreshing');

const resolvedPhase = computed<MkPullRefreshPhase>(() => {
  if (props.disabled) return 'idle';
  if (props.refreshing) return 'refreshing';
  return props.phase;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-pull-refresh__root`,
    `mk-phase-${resolvedPhase.value}`,
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const bodyStyle = computed<Record<string, string>>(() => {
  if (props.disabled || safeDistance.value <= 0) return {};
  return {
    transform: `translateY(${safeDistance.value}px)`,
  };
});

const glyph = computed(() => {
  if (resolvedPhase.value === 'armed') return '↑';
  if (resolvedPhase.value === 'refreshing') return '↻';
  if (resolvedPhase.value === 'done') return '✓';
  return '↓';
});

const phaseLabel = computed(() => {
  if (resolvedPhase.value === 'pulling') return props.pullingLabel;
  if (resolvedPhase.value === 'armed') return props.armedLabel;
  if (resolvedPhase.value === 'refreshing') return props.refreshingLabel;
  if (resolvedPhase.value === 'done') return props.doneLabel;
  return props.idleLabel;
});
</script>
