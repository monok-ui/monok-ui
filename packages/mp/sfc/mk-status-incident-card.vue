<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="title"
    data-scope="status-incident-card"
    :data-status="status"
    :data-severity="severity"
  >
    <view :class="`mk-${designId}-status-incident-card__head`">
      <view :class="`mk-${designId}-status-incident-card__badges`">
        <text :class="`mk-${designId}-status-incident-card__severity`">{{ severityLabel }}</text>
        <text :class="`mk-${designId}-status-incident-card__status`">{{ statusLabel }}</text>
      </view>
      <text v-if="updatedAt" :class="`mk-${designId}-status-incident-card__time`">{{ updatedAt }}</text>
    </view>

    <text :class="`mk-${designId}-status-incident-card__title`">{{ title }}</text>
    <text v-if="summary" :class="`mk-${designId}-status-incident-card__summary`">{{ summary }}</text>

    <view v-if="components.length > 0" :class="`mk-${designId}-status-incident-card__components`">
      <text
        v-for="serviceName in components"
        :key="serviceName"
        :class="`mk-${designId}-status-incident-card__component-chip`"
      >
        {{ serviceName }}
      </text>
    </view>

    <view :class="`mk-${designId}-status-incident-card__footer`">
      <text v-if="startedAt" :class="`mk-${designId}-status-incident-card__started`">
        Started {{ startedAt }}
      </text>
      <view
        v-if="showDetails"
        :class="`mk-${designId}-status-incident-card__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleInspect"
      >
        <text>{{ detailsLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkIncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';
export type MkIncidentSeverity = 'minor' | 'major' | 'critical';

export interface MkStatusIncidentCardProps {
  /** Zero-blur status incident summary card SFC template for uni-app easycom. */
  designId?: string;
  incidentId?: string;
  title: string;
  summary?: string;
  status?: MkIncidentStatus;
  severity?: MkIncidentSeverity;
  startedAt?: string;
  updatedAt?: string;
  components?: string[];
  showDetails?: boolean;
  detailsLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkStatusIncidentCardProps>(), {
  designId: 'solid',
  incidentId: '',
  summary: '',
  status: 'investigating',
  severity: 'minor',
  startedAt: '',
  updatedAt: '',
  components: () => [],
  showDetails: true,
  detailsLabel: 'View timeline',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'inspect', incidentId: string): void;
}>();

const statusLabel = computed(() => {
  if (props.status === 'identified') return 'Identified';
  if (props.status === 'monitoring') return 'Monitoring';
  if (props.status === 'resolved') return 'Resolved';
  return 'Investigating';
});

const severityLabel = computed(() => {
  if (props.severity === 'critical') return 'Critical';
  if (props.severity === 'major') return 'Major';
  return 'Minor';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-status-incident-card__root`,
    `mk-status-${props.status}`,
    `mk-severity-${props.severity}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleInspect() {
  if (props.disabled) return;
  emit('inspect', props.incidentId);
}
</script>
