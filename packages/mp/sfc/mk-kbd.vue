<template>
  <view :class="rootClass" :data-platform="platform">
    <template v-if="displayKeys.length > 0">
      <text
        v-for="(keyToken, idx) in displayKeys"
        :key="`${keyToken}-${idx}`"
        :class="`mk-${designId}-kbd__key`"
      >
        {{ keyToken }}
      </text>
    </template>
    <text v-else-if="formattedHotkey" :class="`mk-${designId}-kbd__key`">
      {{ formattedHotkey }}
    </text>
    <slot v-else />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkKbdPlatform = 'mac' | 'other';

export interface MkKbdProps {
  /** Keyboard shortcut badge SFC template for uni-app easycom. */
  designId?: string;
  hotkey?: string;
  platform?: MkKbdPlatform;
  keys?: string[];
}

const props = withDefaults(defineProps<MkKbdProps>(), {
  designId: 'solid',
  hotkey: '',
  platform: 'other',
  keys: () => [],
});

const KEY_ALIASES: Record<string, string> = {
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  space: ' ',
  spacebar: ' ',
  tab: 'Tab',
  backspace: 'Backspace',
  delete: 'Delete',
  del: 'Delete',
  arrowup: 'ArrowUp',
  up: 'ArrowUp',
  arrowdown: 'ArrowDown',
  down: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  left: 'ArrowLeft',
  arrowright: 'ArrowRight',
  right: 'ArrowRight',
};

const MAC_SYMBOLS: Record<string, string> = {
  Escape: 'Esc',
  Enter: '↵',
  Backspace: '⌫',
  Delete: '⌦',
  Tab: '⇥',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  ' ': 'Space',
};

function formatChord(descriptor: string, platform: MkKbdPlatform): string {
  const tokens = descriptor
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return '';

  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let keyToken = '';

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower === 'mod' || lower === 'cmdorctrl' || lower === 'commandorcontrol') mod = true;
    else if (lower === 'ctrl' || lower === 'control') ctrl = true;
    else if (lower === 'meta' || lower === 'cmd' || lower === 'command' || lower === 'super') meta = true;
    else if (lower === 'alt' || lower === 'option' || lower === 'opt') alt = true;
    else if (lower === 'shift') shift = true;
    else keyToken = token;
  }

  if (!keyToken) return '';
  const lowerKey = keyToken.toLowerCase();
  const key = KEY_ALIASES[lowerKey] ?? (keyToken.length === 1 ? keyToken.toUpperCase() : keyToken);

  if (platform === 'mac') {
    const parts: string[] = [];
    if (ctrl) parts.push('⌃');
    if (alt) parts.push('⌥');
    if (shift) parts.push('⇧');
    if (mod || meta) parts.push('⌘');
    parts.push(MAC_SYMBOLS[key] ?? key);
    return parts.join('');
  }

  const parts: string[] = [];
  if (mod || ctrl) parts.push('Ctrl');
  if (meta) parts.push('Meta');
  if (alt) parts.push('Alt');
  if (shift) parts.push('Shift');
  parts.push(key === ' ' ? 'Space' : MAC_SYMBOLS[key] ?? key);
  return parts.join('+');
}

const rootClass = computed(() =>
  [`mk-${props.designId}-kbd__root`, `mk-platform-${props.platform}`].join(' ')
);
const displayKeys = computed(() => props.keys.filter((k) => k.trim().length > 0));
const formattedHotkey = computed(() =>
  props.hotkey ? formatChord(props.hotkey, props.platform) : ''
);
</script>
