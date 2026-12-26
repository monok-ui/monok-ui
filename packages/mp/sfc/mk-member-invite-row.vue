<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${email} ${role}`"
    data-scope="member-invite-row"
    :data-status="status"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-member-invite-row__main`">
      <text :class="`mk-${designId}-member-invite-row__email`">{{ email }}</text>
      <view :class="`mk-${designId}-member-invite-row__meta`">
        <text>{{ role }}</text>
        <text v-if="invitedBy">Invited by {{ invitedBy }}</text>
        <text v-if="expiresAt">Expires {{ expiresAt }}</text>
      </view>
    </view>

    <view :class="`mk-${designId}-member-invite-row__controls`">
      <text :class="`mk-${designId}-member-invite-row__badge`" :data-status="status">
        {{ statusLabel }}
      </text>
      <view
        v-if="status !== 'accepted' && showResend"
        :class="`mk-${designId}-member-invite-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleResend"
      >
        <text>{{ resendLabel }}</text>
      </view>
      <view
        v-if="status !== 'accepted' && showRevoke"
        :class="[
          `mk-${designId}-member-invite-row__btn`,
          'mk-tone-danger',
        ]"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRevoke"
      >
        <text>{{ revokeLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkMemberInviteStatus = 'pending' | 'accepted' | 'expired';

export interface MkMemberInviteRowProps {
  /** Zero-blur workspace member invitation row SFC template for uni-app easycom. */
  designId?: string;
  email: string;
  role: string;
  invitedBy?: string;
  expiresAt?: string;
  status?: MkMemberInviteStatus;
  showResend?: boolean;
  showRevoke?: boolean;
  resendLabel?: string;
  revokeLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkMemberInviteRowProps>(), {
  designId: 'solid',
  invitedBy: '',
  expiresAt: '',
  status: 'pending',
  showResend: true,
  showRevoke: true,
  resendLabel: 'Resend',
  revokeLabel: 'Revoke',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'resend', email: string): void;
  (e: 'revoke', email: string): void;
}>();

const statusLabel = computed(() => {
  if (props.status === 'accepted') return 'Accepted';
  if (props.status === 'expired') return 'Expired';
  return 'Pending';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-member-invite-row__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleResend() {
  if (props.disabled) return;
  emit('resend', props.email);
}

function handleRevoke() {
  if (props.disabled) return;
  emit('revoke', props.email);
}
</script>
