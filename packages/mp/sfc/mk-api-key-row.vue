<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label"
    data-scope="api-key-row"
  >
    <view :class="`mk-${designId}-api-key-row__meta`">
      <text :class="`mk-${designId}-api-key-row__label`">{{ label }}</text>
      <text v-if="lastUsed" :class="`mk-${designId}-api-key-row__time`">{{ lastUsed }}</text>
    </view>

    <view :class="`mk-${designId}-api-key-row__value-wrap`">
      <text :class="`mk-${designId}-api-key-row__code`" selectable>{{ displayValue }}</text>
    </view>

    <view :class="`mk-${designId}-api-key-row__actions`">
      <view
        :class="`mk-${designId}-api-key-row__btn`"
        role="button"
        :aria-pressed="String(revealed)"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggleReveal"
      >
        <text>{{ revealed ? hideLabel : revealLabel }}</text>
      </view>

      <view
        :class="`mk-${designId}-api-key-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleCopy"
      >
        <text>{{ copied ? copiedLabel : copyLabel }}</text>
      </view>

      <view
        v-if="showRotate"
        :class="`mk-${designId}-api-key-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRotate"
      >
        <text>{{ rotateLabel }}</text>
      </view>

      <view
        v-if="showRevoke"
        :class="`mk-${designId}-api-key-row__btn mk-danger`"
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
import { computed, onBeforeUnmount, ref } from 'vue';

export interface MkApiKeyRowProps {
  /** Zero-blur API key row SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  tokenValue: string;
  lastUsed?: string;
  prefixChars?: number;
  suffixChars?: number;
  showRotate?: boolean;
  showRevoke?: boolean;
  disabled?: boolean;
  revealLabel?: string;
  hideLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  rotateLabel?: string;
  revokeLabel?: string;
}

const props = withDefaults(defineProps<MkApiKeyRowProps>(), {
  designId: 'solid',
  lastUsed: '',
  prefixChars: 7,
  suffixChars: 4,
  showRotate: false,
  showRevoke: false,
  disabled: false,
  revealLabel: 'Reveal',
  hideLabel: 'Hide',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  rotateLabel: 'Rotate',
  revokeLabel: 'Revoke',
});

const emit = defineEmits<{
  (e: 'copy', value: string): void;
  (e: 'rotate'): void;
  (e: 'revoke'): void;
  (e: 'reveal-change', revealed: boolean): void;
}>();

const revealed = ref(false);
const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | null = null;

onBeforeUnmount(() => {
  if (resetTimer !== null) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-api-key-row__root`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const displayValue = computed(() => {
  if (revealed.value) return props.tokenValue;
  const prefix = Math.max(0, Math.floor(props.prefixChars));
  const suffix = Math.max(0, Math.floor(props.suffixChars));
  const raw = props.tokenValue || '';
  if (raw.length <= prefix + suffix) {
    return '•'.repeat(Math.max(8, raw.length));
  }
  return `${raw.substring(0, prefix)}••••••••${raw.substring(raw.length - suffix)}`;
});

function handleToggleReveal() {
  if (props.disabled) return;
  revealed.value = !revealed.value;
  emit('reveal-change', revealed.value);
}

function handleCopy() {
  if (props.disabled) return;
  copied.value = true;
  emit('copy', props.tokenValue);
  if (resetTimer !== null) clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    copied.value = false;
    resetTimer = null;
  }, 1800);
}

function handleRotate() {
  if (props.disabled) return;
  emit('rotate');
}

function handleRevoke() {
  if (props.disabled) return;
  emit('revoke');
}
</script>
