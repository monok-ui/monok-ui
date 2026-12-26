<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${actor} ${action} ${resource}`"
    data-scope="audit-log-entry"
    :data-outcome="outcome"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-audit-log-entry__head`">
      <view :class="`mk-${designId}-audit-log-entry__badges`">
        <text :class="`mk-${designId}-audit-log-entry__outcome`">{{ outcomeLabel }}</text>
        <text :class="`mk-${designId}-audit-log-entry__action`">{{ action }}</text>
      </view>
      <text v-if="timestamp" :class="`mk-${designId}-audit-log-entry__time`">{{ timestamp }}</text>
    </view>

    <view :class="`mk-${designId}-audit-log-entry__body`">
      <text :class="`mk-${designId}-audit-log-entry__summary`">
        {{ actor }} · {{ resource }}
      </text>
      <text v-if="detailText" :class="`mk-${designId}-audit-log-entry__detail`">
        {{ detailText }}
      </text>
    </view>

    <view :class="`mk-${designId}-audit-log-entry__footer`">
      <text v-if="ipAddress" :class="`mk-${designId}-audit-log-entry__ip`">{{ ipAddress }}</text>
      <view
        v-if="showInspect"
        :class="`mk-${designId}-audit-log-entry__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleInspect"
      >
        <text>{{ inspectLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkAuditOutcome = 'success' | 'warning' | 'failure';

export interface MkAuditLogEntryProps {
  /** Zero-blur security audit log entry SFC template for uni-app easycom. */
  designId?: string;
  entryId?: string;
  actor: string;
  action: string;
  resource: string;
  timestamp?: string;
  outcome?: MkAuditOutcome;
  ipAddress?: string;
  detailText?: string;
  showInspect?: boolean;
  inspectLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkAuditLogEntryProps>(), {
  designId: 'solid',
  entryId: '',
  timestamp: '',
  outcome: 'success',
  ipAddress: '',
  detailText: '',
  showInspect: true,
  inspectLabel: 'Inspect',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'inspect', entryId: string): void;
}>();

const outcomeLabel = computed(() => {
  if (props.outcome === 'failure') return 'Failure';
  if (props.outcome === 'warning') return 'Warning';
  return 'Success';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-audit-log-entry__root`,
    `mk-outcome-${props.outcome}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleInspect() {
  if (props.disabled) return;
  emit('inspect', props.entryId);
}
</script>
