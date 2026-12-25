<template>
  <mk-sheet
    :design-id="designId"
    :overlay-id="overlayId"
    :open="open"
    :host="host"
    :allow-interactive-dismiss="allowInteractiveDismiss"
    @request-close="handleRequestClose"
    @update:open="(val) => emit('update:open', val)"
    @did-dismiss="(id) => emit('did-dismiss', id)"
  >
    <view :class="`mk-${designId}-action-sheet__header`" v-if="title || message">
      <text v-if="title" :class="`mk-${designId}-action-sheet__title`">{{ title }}</text>
      <text v-if="message" :class="`mk-${designId}-action-sheet__message`">{{ message }}</text>
    </view>

    <view :class="`mk-${designId}-action-sheet__list`">
      <button
        v-for="item in actionItems"
        :key="item.id"
        :class="getItemClass(item)"
        :disabled="Boolean(item.disabled)"
        :hover-class="item.disabled ? 'none' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="handleSelect(item)"
      >
        {{ item.label }}
      </button>
    </view>

    <button
      v-if="cancelItem"
      :class="`mk-${designId}-action-sheet__cancel`"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="handleCancel"
    >
      {{ cancelItem.label }}
    </button>
  </mk-sheet>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { MpOverlayDismissReason, createMpOverlayHost } from '@monok-ui/mp/overlay-host';
import MkSheet from './mk-sheet.vue';

export interface MkActionSheetItem {
  id: string;
  label: string;
  style?: 'default' | 'destructive' | 'cancel';
  disabled?: boolean;
}

export interface MkActionSheetProps {
  designId?: string;
  overlayId?: string;
  open: boolean;
  title?: string;
  message?: string;
  items: MkActionSheetItem[];
  host?: ReturnType<typeof createMpOverlayHost>;
  allowInteractiveDismiss?: boolean;
}

const props = withDefaults(defineProps<MkActionSheetProps>(), {
  designId: 'solid',
  overlayId: 'mk-action-sheet',
  title: '',
  message: '',
  host: undefined,
  allowInteractiveDismiss: true,
});

const emit = defineEmits<{
  (e: 'select', itemId: string): void;
  (e: 'cancel'): void;
  (e: 'request-close', payload: { reason: MpOverlayDismissReason; presentationId: number }): void;
  (e: 'update:open', value: boolean): void;
  (e: 'did-dismiss', presentationId: number): void;
}>();

const actionItems = computed(() => props.items.filter((item) => item.style !== 'cancel'));
const cancelItem = computed(() => props.items.find((item) => item.style === 'cancel') ?? null);

function getItemClass(item: MkActionSheetItem): string {
  return [
    `mk-${props.designId}-action-sheet__item`,
    item.style === 'destructive' ? 'mk-tone-destructive' : '',
    item.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleSelect(item: MkActionSheetItem) {
  if (item.disabled) return;
  emit('select', item.id);
  emit('update:open', false);
}

function handleCancel() {
  emit('cancel');
  emit('update:open', false);
}

function handleRequestClose(payload: { reason: MpOverlayDismissReason; presentationId: number }) {
  emit('request-close', payload);
  if (payload.reason === 'backdrop' || payload.reason === 'hardware-back') {
    emit('cancel');
  }
}
</script>
