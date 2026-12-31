<template>
  <view style="display: inline-block" @tap="menu.open"><slot name="trigger" /></view>
  <mk-popup :open="snapshot.open" :label="label" @dismiss="menu.close">
    <view v-if="level.depth > 0" :class="part('menu', 'submenu-title')" role="button" @tap="menu.back">
      <view :class="part('menu', 'back-chevron')" aria-hidden="true" />
      <text>{{ level.title }}</text>
    </view>
    <view v-else-if="label" :class="part('popup', 'heading')">{{ label }}</view>
    <view v-if="level.depth > 0" :class="part('menu', 'separator')" />
    <view :class="part('popup', 'body')" role="menu" :aria-label="level.title || label">
      <mk-menu-rows :items="level.items" @choose="menu.choose" />
    </view>
    <view :class="part('popup', 'row')" style="justify-content: center" role="button" @tap="menu.close">
      {{ theme.messages.cancel }}
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { useMenu, type MkMenuEntry } from './internal/menu';
import { usePart, useTheme } from './internal/shared';
import MkMenuRows from './mk-menu-rows.vue';
import MkPopup from './mk-popup.vue';

export type { MkMenuEntry };

const part = usePart();
const theme = useTheme();

export interface MkDropdownMenuProps {
  /** Actions, submenus, separators and section labels. */
  items: readonly MkMenuEntry[];
  /** Heading, also used as the accessible name. */
  label?: string;
}

/** @slot trigger - Button that opens the menu. */
const props = withDefaults(defineProps<MkDropdownMenuProps>(), { label: '' });
const emit = defineEmits<{
  /** An action was chosen. The menu closes by itself. */
  (e: 'select', id: string): void
}>();

const menu = useMenu({ getItems: () => props.items, onSelect: (id) => emit('select', id) });
const { snapshot, level } = menu;
</script>
