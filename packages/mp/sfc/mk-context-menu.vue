<template>
  <mk-anchored
    :open="snapshot.open"
    :label="label || theme.messages.actions"
    :content-key="level.parentId"
    block
    at-touch
    @hold="onHold"
    @dismiss="menu.close"
  >
    <template #trigger>
      <view :class="part('context-menu', 'area', { disabled })"><slot /></view>
    </template>
    <view :class="part('context-menu', 'content')" role="menu" :aria-label="level.title || label || theme.messages.actions">
      <view v-if="level.depth > 0" :class="part('menu', 'submenu-title')" role="button" @tap="menu.back">
        <view :class="part('menu', 'back-chevron')" aria-hidden="true" />
        <text>{{ level.title }}</text>
      </view>
      <view v-if="level.depth > 0" :class="part('menu', 'separator')" />
      <mk-menu-rows :items="level.items" @choose="menu.choose" />
    </view>
  </mk-anchored>
</template>

<script setup lang="ts">
import { useMenu, type MkMenuEntry } from './internal/menu';
import { usePart, useTheme } from './internal/shared';
import MkAnchored from './mk-anchored.vue';
import MkMenuRows from './mk-menu-rows.vue';

const part = usePart();
const theme = useTheme();

/** Opens on a long press. Offer the same actions in a visible place too, because nothing shows that it is there. */
export interface MkContextMenuProps {
  /** Actions, submenus, separators and section labels. */
  items: readonly MkMenuEntry[];
  /** Name of the menu for screen readers. Defaults to the built-in word for actions. */
  label?: string;
  /** Turns the long press off. */
  disabled?: boolean;
}

/** @slot default - The area that opens the menu on a long press. */
const props = withDefaults(defineProps<MkContextMenuProps>(), { label: '', disabled: false });
const emit = defineEmits<{
  /** An action was chosen. The menu closes by itself. */
  (e: 'select', id: string): void;
  /** The menu opened or closed. */
  (e: 'open-change', open: boolean): void;
}>();

const menu = useMenu({
  getItems: () => props.items,
  onSelect: (id) => emit('select', id),
  onOpenChange: (open) => emit('open-change', open),
});
const { snapshot, level } = menu;
const onHold = () => {
  if (!props.disabled) menu.open();
};
</script>
