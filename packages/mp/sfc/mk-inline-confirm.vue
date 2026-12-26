<template>
  <view
    :class="rootClass"
    role="button"
    :aria-disabled="snapshot.disabled ? 'true' : undefined"
    data-scope="inline-confirm"
    :data-phase="snapshot.phase"
    :data-state="snapshot.phase"
    :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap.stop="handlePress"
  >
    <text :class="`mk-${designId}-inline-confirm__label`">{{ displayLabel }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpInlineConfirmModel,
  type MpInlineConfirmPhase,
  type MpInlineConfirmSnapshot,
} from '@monok-ui/mp/inline-confirm';

export interface MkInlineConfirmProps {
  /** Zero-DOM two-step inline confirm button SFC template for uni-app easycom. */
  designId?: string;
  idleLabel?: string;
  armedLabel?: string;
  confirmedLabel?: string;
  armingGuardMs?: number;
  autoResetMs?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkInlineConfirmProps>(), {
  designId: 'solid',
  idleLabel: 'Delete',
  armedLabel: 'Confirm?',
  confirmedLabel: 'Confirmed',
  armingGuardMs: 250,
  autoResetMs: 4000,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'phase-change', phase: MpInlineConfirmPhase): void;
}>();

let resetTimer: ReturnType<typeof setTimeout> | null = null;

function clearResetTimer() {
  if (resetTimer !== null) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
}

const model = createMpInlineConfirmModel({
  armingGuardMs: props.armingGuardMs,
  autoResetMs: props.autoResetMs,
  disabled: props.disabled,
  onConfirm: () => {
    clearResetTimer();
    emit('confirm');
  },
  onPhaseChange: (phase) => {
    if (phase !== 'armed') {
      clearResetTimer();
    }
    emit('phase-change', phase);
  },
});

const snapshot = ref<MpInlineConfirmSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

function scheduleAutoReset() {
  clearResetTimer();
  const delay = Number.isFinite(props.autoResetMs) && props.autoResetMs > 0 ? props.autoResetMs : 4000;
  resetTimer = setTimeout(() => {
    resetTimer = null;
    model.tick();
  }, delay);
}

function handlePress() {
  const result = model.press();
  if (result === 'armed') {
    scheduleAutoReset();
  }
}

function handleCancel() {
  clearResetTimer();
  model.cancel();
}

function handleReset() {
  clearResetTimer();
  model.reset();
}

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  clearResetTimer();
  unsubscribe();
});

const displayLabel = computed(() => {
  if (snapshot.value.phase === 'armed') return props.armedLabel;
  if (snapshot.value.phase === 'confirmed') return props.confirmedLabel;
  return props.idleLabel;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-inline-confirm__root`,
    `mk-phase-${snapshot.value.phase}`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

defineExpose({
  press: handlePress,
  cancel: handleCancel,
  reset: handleReset,
});
</script>
