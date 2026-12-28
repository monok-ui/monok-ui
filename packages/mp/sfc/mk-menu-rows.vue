<template>
  <block v-for="(entry, index) in items" :key="index">
    <view v-if="entry.type === 'separator'" :class="part('menu', 'separator')" />
    <view v-else-if="entry.type === 'label'" :class="part('menu', 'label')">{{ entry.label }}</view>
    <view
      v-else
      :class="part('popup', 'row', { disabled: entry.disabled, destructive: entry.destructive })"
      :hover-class="entry.disabled ? 'none' : 'mk-pressed'"
      role="menuitem"
      :aria-haspopup="entry.type === 'submenu' ? 'menu' : undefined"
      :aria-disabled="Boolean(entry.disabled)"
      @tap="emit('choose', entry)"
    >
      <text style="flex: 1">{{ entry.label }}</text>
      <view v-if="entry.type === 'submenu'" :class="part('menu', 'chevron')" aria-hidden="true" />
    </view>
  </block>
</template>

<script setup lang="ts">
import type { MkMenuEntry } from './internal/menu';
import { usePart } from './internal/shared';

const part = usePart();

/** Building block of every menu: the entries of one level. */
defineProps<{ items: readonly MkMenuEntry[] }>();
const emit = defineEmits<{ (e: 'choose', entry: MkMenuEntry): void }>();
</script>
