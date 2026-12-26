<template>
  <view
    :class="rootClass"
    role="button"
    :aria-label="`${workflowName} — ${statusLabel}`"
    :aria-disabled="disabled ? 'true' : undefined"
    data-scope="ci-build-row"
    :data-status="status"
    :data-disabled="String(disabled)"
    :hover-class="disabled ? '' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap.stop="handleSelect"
  >
    <view :class="`mk-${designId}-ci-build-row__head`">
      <text :class="`mk-${designId}-ci-build-row__workflow`">{{ workflowName }}</text>
      <text :class="`mk-${designId}-ci-build-row__badge`">{{ statusLabel }}</text>
    </view>

    <view :class="`mk-${designId}-ci-build-row__meta`">
      <text v-if="branch" :class="`mk-${designId}-ci-build-row__branch`">{{ branch }}</text>
      <text v-if="commitSha" :class="`mk-${designId}-ci-build-row__sha`">{{ shortSha }}</text>
      <text v-if="durationLabel" :class="`mk-${designId}-ci-build-row__duration`">
        {{ durationLabel }}
      </text>
    </view>

    <view
      v-if="hasPassRatio"
      :class="`mk-${designId}-ci-build-row__track`"
      role="meter"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="passRatio.percent"
    >
      <view
        :class="`mk-${designId}-ci-build-row__fill`"
        :data-status="meterStatus"
        :style="{ inlineSize: `${passRatio.percent}%` }"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { clampMpRatio, computeMpMeterStatus } from '@monok-ui/mp/ratio-clamp';

export type MkCiBuildStatus = 'passed' | 'running' | 'failed' | 'queued';

export interface MkCiBuildRowProps {
  /** Zero-blur CI build status row SFC template for uni-app easycom. */
  designId?: string;
  workflowName: string;
  status: MkCiBuildStatus;
  branch?: string;
  commitSha?: string;
  durationLabel?: string;
  passPercent?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkCiBuildRowProps>(), {
  designId: 'solid',
  branch: '',
  commitSha: '',
  durationLabel: '',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'select'): void;
}>();

const STATUS_LABELS: Record<MkCiBuildStatus, string> = {
  passed: 'Passed',
  running: 'Running',
  failed: 'Failed',
  queued: 'Queued',
};

const statusLabel = computed(() => STATUS_LABELS[props.status]);

const shortSha = computed(() => props.commitSha.slice(0, 7));

const hasPassRatio = computed(
  () => typeof props.passPercent === 'number' && Number.isFinite(props.passPercent)
);

const passRatio = computed(() =>
  clampMpRatio({
    value: typeof props.passPercent === 'number' ? props.passPercent : 0,
    min: 0,
    max: 100,
  })
);

const meterStatus = computed(() =>
  computeMpMeterStatus({
    value: passRatio.value.value,
    min: 0,
    max: 100,
    low: 50,
    high: 90,
    optimum: 100,
  })
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-ci-build-row__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSelect() {
  if (props.disabled) return;
  emit('select');
}
</script>
