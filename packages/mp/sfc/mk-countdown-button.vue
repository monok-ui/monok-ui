<template>
  <view
    :class="rootClass"
    role="button"
    :aria-disabled="snapshot.buttonDisabled ? 'true' : undefined"
    data-scope="countdown-button"
    :data-state="snapshot.coolingDown ? 'cooling-down' : 'idle'"
    :data-remaining="String(snapshot.remainingSeconds)"
    :hover-class="snapshot.buttonDisabled ? '' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap.stop="handleTrigger"
  >
    <text :class="`mk-${designId}-countdown-button__label`">{{ snapshot.displayLabel }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpCountdownButtonModel,
  type MpCountdownButtonSnapshot,
} from '@monok-ui/mp/countdown-button';

export interface MkCountdownButtonProps {
  /** Zero-DOM cooldown countdown button SFC template for uni-app easycom. */
  designId?: string;
  cooldownSeconds?: number;
  idleLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkCountdownButtonProps>(), {
  designId: 'solid',
  cooldownSeconds: 60,
  idleLabel: 'Send code',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'send', snapshot: MpCountdownButtonSnapshot): void;
  (e: 'complete', snapshot: MpCountdownButtonSnapshot): void;
  (e: 'change', snapshot: MpCountdownButtonSnapshot): void;
}>();

let timerId: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

const model = createMpCountdownButtonModel({
  cooldownSeconds: props.cooldownSeconds,
  idleLabel: props.idleLabel,
  disabled: props.disabled,
  onSend: (snap) => emit('send', snap),
  onComplete: (snap) => {
    stopTimer();
    emit('complete', snap);
  },
  onChange: (snap) => emit('change', snap),
});

const snapshot = ref<MpCountdownButtonSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    model.tick(1);
  }, 1000);
}

function handleTrigger() {
  if (model.trigger()) {
    startTimer();
  }
}

function handleReset() {
  stopTimer();
  model.reset();
}

watch(
  () => props.cooldownSeconds,
  (next) => {
    model.setCooldownSeconds(next);
  }
);

watch(
  () => props.idleLabel,
  (next) => {
    model.setIdleLabel(next);
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  stopTimer();
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-countdown-button__root`,
    snapshot.value.coolingDown ? 'mk-cooling-down' : '',
    snapshot.value.buttonDisabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

defineExpose({
  trigger: handleTrigger,
  reset: handleReset,
});
</script>
