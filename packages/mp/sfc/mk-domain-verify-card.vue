<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${domain} verification ${statusLabel}`"
    data-scope="domain-verify-card"
    :data-status="status"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-domain-verify-card__head`">
      <text :class="`mk-${designId}-domain-verify-card__domain`" selectable>{{ domain }}</text>
      <text :class="`mk-${designId}-domain-verify-card__status`">{{ statusLabel }}</text>
    </view>

    <view :class="`mk-${designId}-domain-verify-card__record`">
      <text :class="`mk-${designId}-domain-verify-card__type`">{{ recordType }}</text>
      <text v-if="recordName" :class="`mk-${designId}-domain-verify-card__name`" selectable>
        {{ recordName }}
      </text>
      <text v-if="recordValue" :class="`mk-${designId}-domain-verify-card__value`" selectable>
        {{ recordValue }}
      </text>
    </view>

    <text v-if="checkedAt" :class="`mk-${designId}-domain-verify-card__checked`">
      Last checked {{ checkedAt }}
    </text>

    <view :class="`mk-${designId}-domain-verify-card__actions`">
      <view
        v-if="recordValue && showCopy"
        :class="`mk-${designId}-domain-verify-card__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleCopy"
      >
        <text>{{ copyLabel }}</text>
      </view>

      <view
        v-if="showVerify && status !== 'verified'"
        :class="`mk-${designId}-domain-verify-card__btn mk-tone-primary`"
        role="button"
        :aria-disabled="disabled || verifying ? 'true' : undefined"
        :hover-class="disabled || verifying ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleVerify"
      >
        <text>{{ verifying ? verifyingLabel : verifyLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkDomainVerifyStatus = 'verified' | 'pending' | 'failed';

export interface MkDomainVerifyCardProps {
  /** Zero-blur custom domain DNS verification card SFC template for uni-app easycom. */
  designId?: string;
  domain: string;
  status?: MkDomainVerifyStatus;
  recordType?: string;
  recordName?: string;
  recordValue?: string;
  checkedAt?: string;
  showCopy?: boolean;
  showVerify?: boolean;
  verifying?: boolean;
  copyLabel?: string;
  verifyLabel?: string;
  verifyingLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkDomainVerifyCardProps>(), {
  designId: 'solid',
  status: 'pending',
  recordType: 'TXT',
  recordName: '',
  recordValue: '',
  checkedAt: '',
  showCopy: true,
  showVerify: true,
  verifying: false,
  copyLabel: 'Copy value',
  verifyLabel: 'Verify DNS',
  verifyingLabel: 'Checking…',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'copy', value: string): void;
  (e: 'verify', domain: string): void;
}>();

const STATUS_LABELS: Record<MkDomainVerifyStatus, string> = {
  verified: 'Verified',
  pending: 'Pending DNS',
  failed: 'Verification failed',
};

const statusLabel = computed(() => STATUS_LABELS[props.status]);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-domain-verify-card__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleCopy() {
  if (props.disabled || !props.recordValue) return;
  emit('copy', props.recordValue);
}

function handleVerify() {
  if (props.disabled || props.verifying) return;
  emit('verify', props.domain);
}
</script>
