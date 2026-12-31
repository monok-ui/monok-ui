<template>
  <button
    :class="rootClass"
    :hover-class="snapshot.interactive ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    :disabled="snapshot.disabled"
    :open-type="openType"
    :form-type="snapshot.interactive ? formType : undefined"
    role="button"
    :aria-label="ariaLabel"
    :aria-disabled="!snapshot.interactive"
    @tap="onTap"
  >
    <view v-if="snapshot.pending" :class="part('button', 'spinner', { inline: Boolean(loadingLabel) })" />
    <view :class="part('button', 'label', { concealed: snapshot.pending && !loadingLabel })">
      <text v-if="snapshot.pending && loadingLabel">{{ loadingLabel }}</text>
      <text v-else-if="isDone">{{ doneLabel }}</text>
      <slot v-else />
    </view>
  </button>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { createAsyncActionMachine } from '@monok-ui/core/button';
import { useMachine, usePart } from './internal/shared';

const part = usePart();

export interface MkButtonProps {
  /** Visual weight. Use one `primary` per page. */
  variant?: 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
  /** Control height: 30, 36 or 44 pixels. */
  size?: 'sm' | 'md' | 'lg';
  /** Blocks the button. */
  disabled?: boolean;
  /** Runs on tap. Return a promise and the button shows a spinner until it settles. */
  action?: () => void | Promise<void>;
  /** Shows the spinner and blocks taps. */
  loading?: boolean;
  /** Replaces the label while loading. */
  loadingLabel?: string;
  /** Shown briefly after the `action` promise resolves. */
  doneLabel?: string;
  /** How long `doneLabel` stays visible, in milliseconds. */
  doneDurationMs?: number;
  /** WeChat open capability, such as `share`. */
  openType?: string;
  /** Submits or resets the form around it. */
  formType?: 'submit' | 'reset';
  /** Name for screen readers. Needed when the button shows only an icon. */
  ariaLabel?: string;
}

/** @slot default - Label of the button. `loadingLabel` and `doneLabel` take its place while they show. */
const props = withDefaults(defineProps<MkButtonProps>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  action: undefined,
  loading: undefined,
  loadingLabel: undefined,
  doneLabel: undefined,
  doneDurationMs: 1400,
  openType: undefined,
  formType: undefined,
  ariaLabel: undefined,
});
const emit = defineEmits<{
  /** The button was tapped. Fires before `action` runs, and never while disabled or loading. */
  (e: 'press'): void;
  /** `action` threw or its promise rejected. The error is also written to the console. */
  (e: 'error', error: unknown): void
}>();

const { snapshot, send } = useMachine(createAsyncActionMachine, () => ({
  disabled: props.disabled,
  pending: props.loading,
  onAction: () => {
    emit('press');
    return props.action?.();
  },
  onError: (error: unknown) => {
    console.error(error);
    emit('error', error);
  },
}));
watch(
  () => snapshot.value.status,
  (status) => {
    if (status !== 'completed') return;
    const afterMs = props.doneLabel ? props.doneDurationMs : 0;
    send({ type: 'SCHEDULE_RESET', afterMs, opSeq: snapshot.value.activeOpSeq });
  }
);

const isDone = computed(() => snapshot.value.status === 'completed' && Boolean(props.doneLabel));
const rootClass = computed(() =>
  part('button', 'root', {
    variant: props.variant,
    size: props.size,
    state: isDone.value ? 'completed' : snapshot.value.pending ? 'pending' : 'idle',
    disabled: snapshot.value.disabled,
  })
);
const onTap = () => send({ type: 'TRIGGER' });
</script>
