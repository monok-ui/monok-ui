<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${label} webhook signing secret`"
    data-scope="webhook-secret-card"
    :data-revealed="String(revealed)"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-webhook-secret-card__header`">
      <view :class="`mk-${designId}-webhook-secret-card__meta`">
        <text :class="`mk-${designId}-webhook-secret-card__label`">{{ label }}</text>
        <text v-if="endpointUrl" :class="`mk-${designId}-webhook-secret-card__endpoint`">
          {{ endpointUrl }}
        </text>
      </view>
      <text v-if="rotatedAt" :class="`mk-${designId}-webhook-secret-card__rotated`">
        Rotated {{ rotatedAt }}
      </text>
    </view>

    <view :class="`mk-${designId}-webhook-secret-card__secret-row`">
      <text :class="`mk-${designId}-webhook-secret-card__value`">{{ displaySecret }}</text>
    </view>

    <view :class="`mk-${designId}-webhook-secret-card__actions`">
      <view
        :class="`mk-${designId}-webhook-secret-card__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggleReveal"
      >
        <text>{{ revealed ? hideLabel : revealLabel }}</text>
      </view>
      <view
        :class="`mk-${designId}-webhook-secret-card__btn`"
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
        v-if="showRotate"
        :class="`mk-${designId}-webhook-secret-card__btn mk-tone-danger`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRotate"
      >
        <text>{{ rotateLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkWebhookSecretCardProps {
  /** Zero-blur webhook signing secret card SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  maskedSecret: string;
  secretValue?: string;
  endpointUrl?: string;
  rotatedAt?: string;
  revealed?: boolean;
  showRotate?: boolean;
  revealLabel?: string;
  hideLabel?: string;
  copyLabel?: string;
  rotateLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkWebhookSecretCardProps>(), {
  designId: 'solid',
  secretValue: '',
  endpointUrl: '',
  rotatedAt: '',
  revealed: false,
  showRotate: true,
  revealLabel: 'Reveal',
  hideLabel: 'Hide',
  copyLabel: 'Copy',
  rotateLabel: 'Rotate',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'toggleReveal', nextRevealed: boolean): void;
  (e: 'copy', value: string): void;
  (e: 'rotate'): void;
}>();

const displaySecret = computed(() =>
  props.revealed && props.secretValue ? props.secretValue : props.maskedSecret
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-webhook-secret-card__root`,
    props.revealed ? 'mk-revealed' : '',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleToggleReveal() {
  if (props.disabled) return;
  emit('toggleReveal', !props.revealed);
}

function handleCopy() {
  if (props.disabled) return;
  emit('copy', props.secretValue || props.maskedSecret);
}

function handleRotate() {
  if (props.disabled) return;
  emit('rotate');
}
</script>
