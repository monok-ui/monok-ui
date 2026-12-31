<template>
  <view style="display: inline-block" @tap="send({ type: 'OPEN' })"><slot name="trigger" /></view>
  <mk-popup
    :open="snapshot.open"
    :placement="presentation === 'sheet' ? 'sheet' : 'center'"
    :label="title"
    @dismiss="send({ type: 'REQUEST_CLOSE', reason: 'backdrop' })"
  >
    <view :class="part('dialog', 'title')">{{ title }}</view>
    <view v-if="description" :class="part('dialog', 'description')">{{ description }}</view>
    <slot />
    <view :class="part('dialog', 'footer')"><slot name="footer" /></view>
    <view
      v-if="closeButton"
      :class="part('popup', 'close')"
      role="button"
      :aria-label="theme.messages.close"
      @tap="send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' })"
    >
      ×
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { createDialogMachine } from '@monok-ui/core/dialog';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkPopup from './mk-popup.vue';

const part = usePart();

export interface MkDialogProps {
  /** Open state. Use with `v-model:open`. */
  open?: boolean;
  /** Heading, also used as the accessible name. */
  title: string;
  /** One or two sentences under the title. */
  description?: string;
  /** `sheet` attaches the panel to the bottom edge. */
  presentation?: 'dialog' | 'sheet';
  /** Shows the close button in the corner. */
  closeButton?: boolean;
  /** Closes on a tap outside. */
  closeOnBackdrop?: boolean;
}

/**
 * @slot trigger - Button that opens the dialog.
 * @slot default - Body of the dialog, under the title and description.
 * @slot footer - Action row at the bottom.
 */
const props = withDefaults(defineProps<MkDialogProps>(), {
  open: undefined,
  description: '',
  presentation: 'dialog',
  closeButton: true,
  closeOnBackdrop: true,
});
const emit = defineEmits<{
  /** The dialog opened or closed. */
  (e: 'update:open', open: boolean): void;
  /** Fires with `update:open`. The reason for closing is `backdrop` or `close-trigger`. */
  (e: 'open-change', open: boolean, reason?: string): void;
}>();

const theme = useTheme();
const { snapshot, send } = useMachine(createDialogMachine, () => ({
  open: props.open,
  closeOnBackdrop: props.closeOnBackdrop,
  onOpenChange: (open: boolean, reason?: string) => {
    emit('update:open', open);
    emit('open-change', open, reason);
  },
}));
</script>
