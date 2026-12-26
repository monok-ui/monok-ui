<template>
  <view
    :class="rootClass"
    role="button"
    :aria-label="statusLabel"
    :aria-disabled="snapshot.disabled ? 'true' : undefined"
    aria-live="polite"
    data-scope="copy-feedback"
    :data-status="snapshot.status"
    :data-copied="String(snapshot.copied)"
    :data-disabled="String(snapshot.disabled)"
    :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap.stop="handleCopy"
  >
    <text :class="`mk-${designId}-copy-feedback__label`">{{ statusLabel }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpCopyFeedbackModel,
  type MpCopyFeedbackSnapshot,
  type MpCopyFeedbackStatus,
} from '@monok-ui/mp/copy-feedback';

export interface MkCopyFeedbackProps {
  /** Zero-blur copy feedback control SFC template for uni-app easycom. */
  designId?: string;
  value: string;
  timeoutMs?: number;
  idleLabel?: string;
  copiedLabel?: string;
  errorLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkCopyFeedbackProps>(), {
  designId: 'solid',
  timeoutMs: 3000,
  idleLabel: 'Copy',
  copiedLabel: 'Copied',
  errorLabel: 'Copy failed',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'copy', value: string): void;
  (e: 'statusChange', status: MpCopyFeedbackStatus): void;
}>();

const model = createMpCopyFeedbackModel({
  value: props.value,
  timeoutMs: props.timeoutMs,
  disabled: props.disabled,
  onCopy: (copiedValue) => emit('copy', copiedValue),
  onStatusChange: (nextStatus) => emit('statusChange', nextStatus),
});

const snapshot = ref<MpCopyFeedbackSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.value,
  (nextValue) => {
    model.setValue(nextValue);
  }
);

watch(
  () => props.timeoutMs,
  (nextMs) => {
    model.setTimeoutMs(nextMs);
  }
);

watch(
  () => props.disabled,
  (nextDisabled) => {
    model.setDisabled(Boolean(nextDisabled));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const statusLabel = computed(() => {
  if (snapshot.value.status === 'copied') return props.copiedLabel;
  if (snapshot.value.status === 'error') return props.errorLabel;
  return props.idleLabel;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-copy-feedback__root`,
    `mk-status-${snapshot.value.status}`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleCopy() {
  if (snapshot.value.disabled) return;
  model.markCopied();
}

defineExpose({
  markCopied: () => model.markCopied(),
  markError: () => model.markError(),
  tick: () => model.tick(),
  reset: () => model.reset(),
});
</script>
