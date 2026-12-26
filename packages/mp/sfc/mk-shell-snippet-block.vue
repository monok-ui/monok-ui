<template>
  <view
    :class="rootClass"
    data-scope="shell-snippet-block"
    :data-shell="shell"
  >
    <view :class="`mk-${designId}-shell-snippet-block__header`" data-part="header">
      <text :class="`mk-${designId}-shell-snippet-block__label`" data-part="label">
        {{ title || (shell === 'powershell' ? 'PowerShell' : 'POSIX Shell') }}
      </text>
      <view
        v-if="copyable"
        :class="`mk-${designId}-shell-snippet-block__copy`"
        data-part="copy"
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

    <scroll-view scroll-x :class="`mk-${designId}-shell-snippet-block__viewport`" data-part="viewport">
      <text :class="`mk-${designId}-shell-snippet-block__code`" data-part="code" selectable>
        {{ formattedCommand }}
      </text>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

export type MkShellDialect = 'posix' | 'powershell';

export interface MkShellSnippetBlockProps {
  /** Zero-blur shell-safe escaped CLI snippet block SFC template for uni-app easycom. */
  designId?: string;
  command: string;
  args?: string[];
  shell?: MkShellDialect;
  title?: string;
  copyable?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  timeoutMs?: number;
}

const props = withDefaults(defineProps<MkShellSnippetBlockProps>(), {
  designId: 'solid',
  args: () => [],
  shell: 'posix',
  title: '',
  copyable: true,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  timeoutMs: 1800,
});

const emit = defineEmits<{
  (e: 'copy', snippet: string): void;
}>();

const copied = ref(false);
let timerId: ReturnType<typeof setTimeout> | null = null;

function sanitizeShellToken(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

function quoteArg(raw: string, dialect: MkShellDialect): string {
  const clean = sanitizeShellToken(raw);
  if (dialect === 'powershell') {
    return `'${clean.replace(/'/g, "''")}'`;
  }
  return `'${clean.replace(/'/g, "'\\''")}'`;
}

const formattedCommand = computed(() => {
  const head = sanitizeShellToken(props.command.trim());
  if (!props.args.length) return head;
  const escapedArgs = props.args.map((arg) => quoteArg(arg, props.shell));
  return [head, ...escapedArgs].filter(Boolean).join(' ');
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-shell-snippet-block__root`,
    `mk-shell-${props.shell}`,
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
  const snippet = formattedCommand.value;
  const maybeUni = (globalThis as { uni?: { setClipboardData?: (opts: { data: string }) => void } }).uni;
  if (maybeUni?.setClipboardData) {
    maybeUni.setClipboardData({ data: snippet });
  }
  copied.value = true;
  emit('copy', snippet);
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
