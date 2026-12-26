<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${environment} deployment ${status}`"
    data-scope="deployment-row"
    :data-status="status"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-deployment-row__main`">
      <view :class="`mk-${designId}-deployment-row__heading`">
        <text :class="`mk-${designId}-deployment-row__env`">{{ environment }}</text>
        <text :class="`mk-${designId}-deployment-row__status mk-status-${status}`">
          {{ status }}
        </text>
      </view>
      <view :class="`mk-${designId}-deployment-row__meta`">
        <text :class="`mk-${designId}-deployment-row__branch`">{{ branchName }}</text>
        <text :class="`mk-${designId}-deployment-row__sha`">{{ commitSha }}</text>
        <text v-if="author" :class="`mk-${designId}-deployment-row__author`">{{ author }}</text>
      </view>
    </view>

    <view :class="`mk-${designId}-deployment-row__side`">
      <text v-if="deployedAt" :class="`mk-${designId}-deployment-row__time`">{{ deployedAt }}</text>
      <view
        v-if="showAction"
        :class="`mk-${designId}-deployment-row__action`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleAction"
      >
        <text>{{ actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkDeploymentStatus = 'ready' | 'building' | 'failed' | 'queued';

export interface MkDeploymentRowProps {
  /** Zero-blur deployment history row SFC template for uni-app easycom. */
  designId?: string;
  environment: string;
  branchName: string;
  commitSha: string;
  status?: MkDeploymentStatus;
  deployedAt?: string;
  author?: string;
  showAction?: boolean;
  actionLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkDeploymentRowProps>(), {
  designId: 'solid',
  status: 'ready',
  deployedAt: '',
  author: '',
  showAction: true,
  actionLabel: 'Inspect',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'action', commitSha: string): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-deployment-row__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleAction() {
  if (props.disabled) return;
  emit('action', props.commitSha);
}
</script>
