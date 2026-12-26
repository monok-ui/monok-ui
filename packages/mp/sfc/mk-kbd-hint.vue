<template>
  <view
    :class="rootClass"
    :data-platform="platform"
    :data-compact="compact ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-kbd-hint__label`" data-part="label">
      {{ label }}
    </text>
    <text
      v-if="displayKeys.length > 0"
      :class="`mk-${designId}-kbd-hint__keys`"
      data-part="keys"
    >
      {{ displayKeys.join(separator) }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkKbdHintProps {
  /** Inline keyboard hint label + shortcut keycap SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  keys?: string[];
  platform?: 'mac' | 'other';
  compact?: boolean;
}

const props = withDefaults(defineProps<MkKbdHintProps>(), {
  designId: 'solid',
  keys: () => [],
  platform: 'other',
  compact: false,
});

const MAC_KEY_MAP: Record<string, string> = {
  mod: '⌘',
  cmd: '⌘',
  meta: '⌘',
  ctrl: '⌃',
  alt: '⌥',
  option: '⌥',
  shift: '⇧',
  enter: '↵',
  esc: 'Esc',
  escape: 'Esc',
};

const OTHER_KEY_MAP: Record<string, string> = {
  mod: 'Ctrl',
  cmd: 'Meta',
  meta: 'Meta',
  ctrl: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  enter: 'Enter',
  esc: 'Esc',
  escape: 'Esc',
};

const displayKeys = computed(() => {
  const table = props.platform === 'mac' ? MAC_KEY_MAP : OTHER_KEY_MAP;
  return props.keys
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => table[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k));
});

const separator = computed(() => (props.platform === 'mac' ? '' : '+'));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-kbd-hint__root`,
    props.compact ? 'mk-compact' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
