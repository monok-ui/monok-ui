<template>
  <view v-if="$slots.trigger" style="display: inline-block" @tap="setOpen(true)">
    <slot name="trigger" />
  </view>
  <mk-popup
    :open="isOpen"
    placement="sheet"
    :label="title || theme.messages.actions"
    @dismiss="close('backdrop')"
  >
    <view v-if="title || description" :class="part('action-sheet', 'header')">
      <view v-if="title" :class="part('dialog', 'title')" style="padding: 0">{{ title }}</view>
      <view v-if="description" :class="part('dialog', 'description')" style="margin-bottom: 0">{{ description }}</view>
    </view>
    <view :class="part('action-sheet', 'list')" role="menu" :aria-label="title || theme.messages.actions">
      <view
        v-for="item in items"
        :key="item.id"
        :class="part('action-sheet', 'item', { destructive: item.destructive, disabled: item.disabled })"
        :hover-class="item.disabled ? 'none' : 'mk-pressed'"
        role="menuitem"
        :aria-disabled="Boolean(item.disabled)"
        @tap="onSelect(item)"
      >
        {{ item.label }}
      </view>
      <view
        :class="part('action-sheet', 'cancel')"
        hover-class="mk-pressed"
        role="button"
        @tap="close('close-trigger')"
      >
        {{ cancelLabel || theme.messages.cancel }}
      </view>
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePart, useTheme } from './internal/shared';
import MkPopup from './mk-popup.vue';

const part = usePart();
const theme = useTheme();

export interface MkActionSheetItem {
  /** Action identifier. */
  id: string;
  /** Visible action label. */
  label: string;
  /** Styles the action as destructive. */
  destructive?: boolean;
  /** Disables selecting this action. */
  disabled?: boolean;
  /** Runs when this action is selected. */
  onSelect?: () => void;
}

export interface MkActionSheetProps {
  /** Optional heading shown at the top of the panel. */
  title?: string;
  /** Optional supporting text shown under the title. */
  description?: string;
  /** Actions rendered as pill rows in the panel. */
  items: readonly MkActionSheetItem[];
  /** Label for the final cancel button. Defaults to the built-in cancel text. */
  cancelLabel?: string;
  /** Controlled open state. Use with `v-model:open`. */
  open?: boolean;
  /** Opens the action sheet on first render. */
  defaultOpen?: boolean;
}

/** @slot trigger - Button that opens the action sheet. */
const props = withDefaults(defineProps<MkActionSheetProps>(), {
  title: undefined,
  description: undefined,
  cancelLabel: undefined,
  open: undefined,
  defaultOpen: false,
});

const emit = defineEmits<{
  /** An action was chosen. Fires after its own `onSelect`, then the sheet closes. */
  (e: 'select', id: string): void;
  /** The action sheet opened or closed. */
  (e: 'update:open', open: boolean): void;
  /** Fires with `update:open`. The reason for closing is `action`, `backdrop` or `close-trigger`. */
  (e: 'open-change', open: boolean, reason?: string): void;
}>();

const ownOpen = ref(props.defaultOpen);
const isOpen = computed(() => (props.open !== undefined ? props.open : ownOpen.value));

function setOpen(next: boolean, reason?: string) {
  if (props.open === undefined) ownOpen.value = next;
  emit('update:open', next);
  emit('open-change', next, reason);
}

function close(reason?: string) {
  setOpen(false, reason);
}

function onSelect(item: MkActionSheetItem) {
  if (item.disabled) return;
  item.onSelect?.();
  emit('select', item.id);
  close('action');
}
</script>
