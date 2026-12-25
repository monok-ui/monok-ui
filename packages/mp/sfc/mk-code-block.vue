<template>
  <view :class="rootClass">
    <view v-if="filename || language || copyable" :class="`mk-${designId}-code-block__header`">
      <text :class="`mk-${designId}-code-block__title`">{{ filename || language || 'Code' }}</text>
      <view
        v-if="copyable"
        :class="`mk-${designId}-code-block__copy`"
        role="button"
        :aria-label="copied ? copiedLabel : copyLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleCopy"
      >
        <text>{{ copied ? copiedLabel : copyLabel }}</text>
      </view>
    </view>

    <scroll-view scroll-x :class="`mk-${designId}-code-block__viewport`">
      <text :class="`mk-${designId}-code-block__code`" selectable>{{ code }}</text>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

export interface MkCodeBlockProps {
  /** Selectable horizontal-scroll code snippet SFC template for uni-app easycom. */
  designId?: string;
  code: string;
  language?: string;
  filename?: string;
  copyable?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  timeoutMs?: number;
}

const props = withDefaults(defineProps<MkCodeBlockProps>(), {
  designId: 'solid',
  language: '',
  filename: '',
  copyable: true,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  timeoutMs: 1800,
});

const emit = defineEmits<{
  (e: 'copy', code: string): void;
}>();

const copied = ref(false);
let timerId: ReturnType<typeof setTimeout> | null = null;

const rootClass = computed(() =>
  [
    `mk-${props.designId}-code-block__root`,
    copied.value ? 'mk-state-copied' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function clearTimer() {
  if (timerId !== null) {
    clearTimeout(timerId);
    timerId = null;
  }
}

function handleCopy() {
  const maybeUni = (globalThis as { uni?: { setClipboardData?: (opts: { data: string }) => void } }).uni;
  if (maybeUni?.setClipboardData) {
    maybeUni.setClipboardData({ data: props.code });
  }
  copied.value = true;
  emit('copy', props.code);
  clearTimer();
  if (props.timeoutMs > 0) {
    timerId = setTimeout(() => {
      copied.value = false;
      timerId = null;
    }, props.timeoutMs);
  }
}

onBeforeUnmount(clearTimer);
</script>
