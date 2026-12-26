<template>
  <view
    :class="rootClass"
    role="listitem"
    data-scope="incident-timeline-row"
    :data-phase="phase"
  >
    <view :class="`mk-${designId}-incident-timeline-row__rail`" aria-hidden="true">
      <view :class="[`mk-${designId}-incident-timeline-row__dot`, `mk-phase-${phase}`]" />
      <view v-if="!isLast" :class="`mk-${designId}-incident-timeline-row__line`" />
    </view>

    <view :class="`mk-${designId}-incident-timeline-row__body`">
      <view :class="`mk-${designId}-incident-timeline-row__header`">
        <text :class="[`mk-${designId}-incident-timeline-row__phase`, `mk-phase-${phase}`]">
          {{ phaseLabel }}
        </text>
        <text :class="`mk-${designId}-incident-timeline-row__time`">{{ timestamp }}</text>
      </view>

      <text :class="`mk-${designId}-incident-timeline-row__message`">{{ message }}</text>

      <text v-if="author" :class="`mk-${designId}-incident-timeline-row__author`">
        {{ author }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkIncidentPhase = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export interface MkIncidentTimelineRowProps {
  /** Zero-blur incident timeline entry row SFC template for uni-app easycom. */
  designId?: string;
  phase: MkIncidentPhase;
  timestamp: string;
  message: string;
  author?: string;
  isLast?: boolean;
}

const props = withDefaults(defineProps<MkIncidentTimelineRowProps>(), {
  designId: 'solid',
  author: '',
  isLast: false,
});

const PHASE_LABELS: Record<MkIncidentPhase, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

const phaseLabel = computed(() => PHASE_LABELS[props.phase] ?? props.phase);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-incident-timeline-row__root`,
    `mk-phase-${props.phase}`,
    props.isLast ? 'mk-last' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
