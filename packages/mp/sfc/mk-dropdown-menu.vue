<template>
  <view style="display: inline-block" @tap="send({ type: 'OPEN', focusFirst: false })"><slot name="trigger" /></view>
  <mk-popup :open="snapshot.open" :label="label" @dismiss="onClose">
    <view v-if="currentLevel.title" :class="part('menu', 'submenu-title')" role="button" @tap="goBack">
      <view :class="part('menu', 'back-chevron')" aria-hidden="true" />
      <text>{{ currentLevel.title }}</text>
    </view>
    <view v-else-if="label" :class="part('popup', 'heading')">{{ label }}</view>
    <view v-if="currentLevel.title" :class="part('menu', 'separator')" />
    <view :class="part('popup', 'body')" role="menu" :aria-label="currentLevel.title || label">
      <block v-for="(entry, index) in currentLevel.items" :key="index">
        <view v-if="entry.type === 'separator'" :class="part('menu', 'separator')" />
        <view v-else-if="entry.type === 'label'" :class="part('menu', 'label')">{{ entry.label }}</view>
        <view
          v-else-if="entry.type === 'submenu'"
          :class="part('popup', 'row', { disabled: entry.disabled })"
          hover-class="mk-pressed"
          role="menuitem"
          aria-haspopup="menu"
          :aria-disabled="Boolean(entry.disabled)"
          @tap="openSubmenu(entry)"
        >
          <text style="flex: 1">{{ entry.label }}</text>
          <view :class="part('menu', 'chevron')" aria-hidden="true" />
        </view>
        <view
          v-else
          :class="part('popup', 'row', { disabled: entry.disabled, destructive: entry.destructive })"
          hover-class="mk-pressed"
          role="menuitem"
          :aria-disabled="Boolean(entry.disabled)"
          @tap="send({ type: 'SELECT', id: entry.id })"
        >
          {{ entry.label }}
        </view>
      </block>
    </view>
    <view :class="part('popup', 'row')" style="justify-content: center" role="button" @tap="onClose">
      {{ theme.messages.cancel }}
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { createMenuMachine } from '@monok-ui/core/menu';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkPopup from './mk-popup.vue';

const part = usePart();

export interface MkMenuEntry {
  /** Leave out for an action, or use `'submenu'`, `'separator'`, or `'label'`. */
  type?: 'item' | 'submenu' | 'separator' | 'label';
  /** Required for actions and submenus. */
  id?: string;
  label?: string;
  disabled?: boolean;
  /** Marks an action that deletes or cannot be undone. */
  destructive?: boolean;
  /** Nested entries shown in place when a submenu opens. */
  items?: MkMenuEntry[];
}

const props = withDefaults(defineProps<{ items: MkMenuEntry[]; label?: string }>(), { label: '' });
const emit = defineEmits<{ (e: 'select', id: string): void }>();

const theme = useTheme();
const path = ref<string[]>([]);

const currentLevel = computed(() => {
  let items = props.items;
  let title = '';
  for (const id of path.value) {
    const found = items.find((entry) => entry.type === 'submenu' && entry.id === id);
    if (!found || !found.items) break;
    title = found.label ?? '';
    items = found.items;
  }
  return { items, title };
});

const actions = computed(() =>
  currentLevel.value.items
    .filter((entry) => entry.type !== 'separator' && entry.type !== 'label' && entry.type !== 'submenu')
    .map((entry) => ({ id: entry.id ?? '', label: entry.label ?? '', disabled: entry.disabled }))
);

const { snapshot, send } = useMachine(createMenuMachine, () => ({
  items: actions.value,
  onOpenChange: (open: boolean) => {
    if (!open) path.value = [];
  },
  onSelect: (item: { id: string }) => emit('select', item.id),
}));

const openSubmenu = (entry: MkMenuEntry) => {
  if (entry.disabled || !entry.id) return;
  path.value = [...path.value, entry.id];
};
const goBack = () => {
  path.value = path.value.slice(0, -1);
};
const onClose = () => {
  path.value = [];
  send({ type: 'CLOSE' });
};
</script>
