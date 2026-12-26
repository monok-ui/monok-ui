<template>
  <view
    :class="rootClass"
    role="region"
    :aria-label="label"
    data-scope="deploy-progress-card"
    :data-status="status"
    :data-percent="clampedPercent"
  >
    <view :class="`mk-${designId}-deploy-progress-card__header`" data-part="header">
      <text :class="`mk-${designId}-deploy-progress-card__label`" data-part="label">{{ label }}</text>
      <text :class="`mk-${designId}-deploy-progress-card__status`" data-part="status">
        {{ statusLabel }}
      </text>
    </view>
    <view
      :class="`mk-${designId}-deploy-progress-card__track`"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="clampedPercent"
      data-part="track"
    >
      <view
        :class="`mk-${designId}-deploy-progress-card__fill`"
        :style="{ inlineSize: `${clampedPercent}%` }"
        data-part="fill"
      />
    </view>
    <view :class="`mk-${designId}-deploy-progress-card__meta`" data-part="meta">
      <text :class="`mk-${designId}-deploy-progress-card__percent`" data-part="percent">
        {{ clampedPercent }}%
      </text>
      <text
        v-if="stage"
        :class="`mk-${designId}-deploy-progress-card__stage`"
        data-part="stage"
      >
        {{ stage }}
      </text>
      <text
        v-if="release"
        :class="`mk-${designId}-deploy-progress-card__release`"
        data-part="release"
      >
        {{ release }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkDeployProgressStatus = 'queued' | 'running' | 'succeeded' | 'failed';

export interface MkDeployProgressCardProps {
  /** Zero-blur deployment rollout progress card SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  stage?: string;
  release?: string;
  status?: MkDeployProgressStatus;
  percent?: number;
}

const props = withDefaults(defineProps<MkDeployProgressCardProps>(), {
  designId: 'solid',
  label: 'Production rollout',
  stage: '',
  release: '',
  status: 'running',
  percent: 0,
});

const clampedPercent = computed(() => {
  if (!Number.isFinite(props.percent)) return 0;
  return Math.max(0, Math.min(100, Math.round(props.percent)));
});

const statusLabel = computed(() => {
  switch (props.status) {
    case 'queued':
      return 'Queued';
    case 'succeeded':
      return 'Succeeded';
    case 'failed':
      return 'Failed';
    default:
      return 'Running';
  }
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-deploy-progress-card__root`,
    `mk-status-${props.status}`,
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
