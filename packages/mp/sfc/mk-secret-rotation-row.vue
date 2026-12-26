<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="`${secretName} secret rotation ${statusLabel}`"
    data-scope="secret-rotation-row"
    :data-status="status"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-secret-rotation-row__main`">
      <view :class="`mk-${designId}-secret-rotation-row__head`">
        <text :class="`mk-${designId}-secret-rotation-row__name`">{{ secretName }}</text>
        <text :class="`mk-${designId}-secret-rotation-row__status`">{{ statusLabel }}</text>
      </view>

      <view :class="`mk-${designId}-secret-rotation-row__meta`">
        <text v-if="keyPrefix" :class="`mk-${designId}-secret-rotation-row__prefix`" selectable>
          {{ keyPrefix }}
        </text>
        <text v-if="lastRotatedAt" :class="`mk-${designId}-secret-rotation-row__rotated`">
          Rotated {{ lastRotatedAt }}
        </text>
        <text v-if="expiresAt" :class="`mk-${designId}-secret-rotation-row__expires`">
          Expires {{ expiresAt }}
        </text>
      </view>
    </view>

    <view :class="`mk-${designId}-secret-rotation-row__actions`">
      <view
        v-if="showInspect"
        :class="`mk-${designId}-secret-rotation-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleInspect"
      >
        <text>{{ inspectLabel }}</text>
      </view>

      <view
        v-if="showRotate"
        :class="`mk-${designId}-secret-rotation-row__btn mk-tone-primary`"
        role="button"
        :aria-disabled="disabled || status === 'rotating' ? 'true' : undefined"
        :hover-class="disabled || status === 'rotating' ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRotate"
      >
        <text>{{ status === 'rotating' ? rotatingLabel : rotateLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkSecretRotationStatus = 'active' | 'expiring' | 'expired' | 'rotating';

export interface MkSecretRotationRowProps {
  /** Zero-blur secret rotation schedule row SFC template for uni-app easycom. */
  designId?: string;
  secretId?: string;
  secretName: string;
  keyPrefix?: string;
  status?: MkSecretRotationStatus;
  lastRotatedAt?: string;
  expiresAt?: string;
  showInspect?: boolean;
  showRotate?: boolean;
  inspectLabel?: string;
  rotateLabel?: string;
  rotatingLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkSecretRotationRowProps>(), {
  designId: 'solid',
  secretId: '',
  keyPrefix: '',
  status: 'active',
  lastRotatedAt: '',
  expiresAt: '',
  showInspect: true,
  showRotate: true,
  inspectLabel: 'Inspect',
  rotateLabel: 'Rotate',
  rotatingLabel: 'Rotating…',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'rotate', secretId: string): void;
  (e: 'inspect', secretId: string): void;
}>();

const STATUS_LABELS: Record<MkSecretRotationStatus, string> = {
  active: 'Active',
  expiring: 'Expiring soon',
  expired: 'Expired',
  rotating: 'Rotating',
};

const statusLabel = computed(() => STATUS_LABELS[props.status]);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-secret-rotation-row__root`,
    `mk-status-${props.status}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleRotate() {
  if (props.disabled || props.status === 'rotating') return;
  emit('rotate', props.secretId);
}

function handleInspect() {
  if (props.disabled) return;
  emit('inspect', props.secretId);
}
</script>
