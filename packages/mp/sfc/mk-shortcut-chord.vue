<template>
  <view
    :class="rootClass"
    data-scope="shortcut-chord"
    :data-platform="platform"
    :data-chord="chord"
  >
    <text :class="`mk-${designId}-shortcut-chord__label`" data-part="label">{{ displayLabel }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkShortcutChordPlatform = 'mac' | 'other';

export interface MkShortcutChordProps {
  /** Zero-blur platform-aware shortcut chord keycap SFC template for uni-app easycom. */
  designId?: string;
  chord: string;
  platform?: MkShortcutChordPlatform;
}

const props = withDefaults(defineProps<MkShortcutChordProps>(), {
  designId: 'solid',
  platform: 'other',
});

const KEY_SYMBOLS_MAC: Record<string, string> = {
  escape: 'Esc',
  esc: 'Esc',
  enter: '↵',
  return: '↵',
  backspace: '⌫',
  delete: '⌦',
  tab: '⇥',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  space: 'Space',
};

const displayLabel = computed(() => {
  const tokens = props.chord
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
  const formattedKey =
    KEY_SYMBOLS_MAC[lowerKey] ?? (keyToken.length === 1 ? keyToken.toUpperCase() : keyToken);

  if (props.platform === 'mac') {
    const parts: string[] = [];
    if (ctrl) parts.push('⌃');
    if (alt) parts.push('⌥');
    if (shift) parts.push('⇧');
    if (mod || meta) parts.push('⌘');
    parts.push(formattedKey);
    return parts.join('');
  }

  const parts: string[] = [];
  if (mod || ctrl) parts.push('Ctrl');
  if (meta) parts.push('Meta');
  if (alt) parts.push('Alt');
  if (shift) parts.push('Shift');
  parts.push(formattedKey);
  return parts.join('+');
});

const rootClass = computed(() => `mk-${props.designId}-shortcut-chord__root`);
</script>
