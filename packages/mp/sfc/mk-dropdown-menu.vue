<template>
  <view style="display: inline-block" @tap="send({ type: 'OPEN', focusFirst: false })"><slot name="trigger" /></view>
  <mk-popup :open="snapshot.open" :label="label" @dismiss="onClose">
    <view v-if="label" :class="part('popup', 'heading')">{{ label }}</view>
    <view :class="part('popup', 'body')" role="menu" :aria-label="label">
      <block v-for="(entry, index) in items" :key="index">
        <view v-if="entry.type === 'separator'" :class="part('menu', 'separator')" />
        <view v-else-if="entry.type === 'label'" :class="part('menu', 'label')">{{ entry.label }}</view>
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
import { computed } from 'vue';
import { createMenuMachine } from '@monok-ui/core/menu';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkPopup from './mk-popup.vue';

const part = usePart();

export interface MkMenuEntry {
  /** Leave out for an action. */
  type?: 'item' | 'separator' | 'label';
  /** Required for actions. */
  id?: string;
  label?: string;
  disabled?: boolean;
  /** Marks an action that deletes or cannot be undone. */
  destructive?: boolean;
}

const props = withDefaults(defineProps<{ items: MkMenuEntry[]; label?: string }>(), { label: '' });
const emit = defineEmits<{ (e: 'select', id: string): void }>();

const theme = useTheme();
const actions = computed(() =>
  props.items
    .filter((entry) => entry.type !== 'separator' && entry.type !== 'label')
    .map((entry) => ({ id: entry.id ?? '', label: entry.label ?? '', disabled: entry.disabled }))
);
const { snapshot, send } = useMachine(createMenuMachine, () => ({
  items: actions.value,
  onSelect: (item: { id: string }) => emit('select', item.id),
}));
const onClose = () => send({ type: 'CLOSE' });
</script>
