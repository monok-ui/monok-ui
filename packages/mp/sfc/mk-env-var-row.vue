<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="name"
    data-scope="env-var-row"
    :data-secret="String(secret)"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-env-var-row__meta`">
      <text :class="`mk-${designId}-env-var-row__name`">{{ name }}</text>
      <text v-if="environment" :class="`mk-${designId}-env-var-row__env`">{{ environment }}</text>
    </view>

    <view :class="`mk-${designId}-env-var-row__value-wrap`">
      <text :class="`mk-${designId}-env-var-row__value`" selectable>{{ displayedValue }}</text>
    </view>

    <view :class="`mk-${designId}-env-var-row__actions`">
      <view
        v-if="secret"
        :class="`mk-${designId}-env-var-row__btn`"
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
        :class="`mk-${designId}-env-var-row__btn`"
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
        v-if="!readonly && showEdit"
        :class="`mk-${designId}-env-var-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleEdit"
      >
        <text>{{ editLabel }}</text>
      </view>

      <view
        v-if="!readonly && showRemove"
        :class="`mk-${designId}-env-var-row__btn mk-danger`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleRemove"
      >
        <text>{{ removeLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

export interface MkEnvVarRowProps {
  /** Zero-blur environment variable row SFC template for uni-app easycom. */
  designId?: string;
  name: string;
  varValue: string;
  environment?: string;
  secret?: boolean;
  readonly?: boolean;
  showEdit?: boolean;
  showRemove?: boolean;
  disabled?: boolean;
  revealLabel?: string;
  hideLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  editLabel?: string;
  removeLabel?: string;
}

const props = withDefaults(defineProps<MkEnvVarRowProps>(), {
  designId: 'solid',
  environment: '',
  secret: false,
  readonly: false,
  showEdit: true,
  showRemove: true,
  disabled: false,
  revealLabel: 'Reveal',
  hideLabel: 'Hide',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  editLabel: 'Edit',
  removeLabel: 'Remove',
});

const emit = defineEmits<{
  (e: 'copy', detail: { name: string; value: string }): void;
  (e: 'edit', name: string): void;
  (e: 'remove', name: string): void;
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
    `mk-${props.designId}-env-var-row__root`,
    props.disabled ? 'mk-disabled' : '',
    props.readonly ? 'mk-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const displayedValue = computed(() => {
  if (!props.secret || revealed.value) return props.varValue;
  return '••••••••••••';
});

function handleToggleReveal() {
  if (props.disabled || !props.secret) return;
  revealed.value = !revealed.value;
  emit('reveal-change', revealed.value);
}

function handleCopy() {
  if (props.disabled) return;
  copied.value = true;
  emit('copy', { name: props.name, value: props.varValue });
  if (resetTimer !== null) clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    copied.value = false;
    resetTimer = null;
  }, 1800);
}

function handleEdit() {
  if (props.disabled || props.readonly) return;
  emit('edit', props.name);
}

function handleRemove() {
  if (props.disabled || props.readonly) return;
  emit('remove', props.name);
}
</script>
