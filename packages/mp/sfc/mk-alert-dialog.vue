<template>
  <view v-if="$slots.trigger" style="display: inline-block" @tap="change(true)"><slot name="trigger" /></view>
  <mk-popup :open="isOpen" placement="center" role="alertdialog" :label="title" panel-style="max-width: 320px">
    <view :class="part('dialog', 'title')" style="padding: 0">{{ title }}</view>
    <view v-if="description" :class="part('dialog', 'description')">{{ description }}</view>
    <slot />
    <view :class="part('dialog', 'footer')">
      <view :class="part('dialog', 'action')">
        <mk-button variant="surface" size="lg" :disabled="pending" @press="change(false, 'close-trigger')">
          {{ cancelLabel || theme.messages.cancel }}
        </mk-button>
      </view>
      <view :class="part('dialog', 'action')">
        <mk-button :variant="destructive ? 'danger' : 'primary'" size="lg" :action="run" @error="emit('error', $event)">
          {{ confirmLabel || theme.messages.confirm }}
        </mk-button>
      </view>
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePart, useTheme } from './internal/shared';
import MkButton from './mk-button.vue';
import MkPopup from './mk-popup.vue';

const part = usePart();
const theme = useTheme();

export interface MkAlertDialogProps {
  /** The question, such as "Delete this project?". */
  title: string;
  /** What happens after confirming. */
  description?: string;
  /** Text of the confirm button. Name the action, such as "Delete". */
  confirmLabel?: string;
  /** Text of the cancel button. */
  cancelLabel?: string;
  /** Colors the confirm button as a warning. For actions that cannot be undone. */
  destructive?: boolean;
  /** Runs on confirm. Return a promise and the question stays open until it resolves. */
  action?: () => void | Promise<void>;
  /** Open state. Use with `v-model:open`. */
  open?: boolean;
  /** Opens the question on first render. */
  defaultOpen?: boolean;
}

/**
 * @slot trigger - Button that opens the question.
 * @slot default - More content under the description.
 */
const props = withDefaults(defineProps<MkAlertDialogProps>(), {
  description: '',
  confirmLabel: '',
  cancelLabel: '',
  destructive: false,
  action: undefined,
  open: undefined,
  defaultOpen: false,
});
const emit = defineEmits<{
  /** The question opened or closed. */
  (e: 'update:open', open: boolean): void;
  /** Fires with `update:open`. The reason is `close-trigger` on cancel and `programmatic` on confirm. */
  (e: 'open-change', open: boolean, reason?: string): void;
  /** The confirm button was tapped. Fires before `action` runs. */
  (e: 'confirm'): void;
  /** `action` threw or rejected. The question stays open. */
  (e: 'error', error: unknown): void;
}>();

const ownOpen = ref(props.defaultOpen);
const isOpen = computed(() => props.open ?? ownOpen.value);
const pending = ref(false);

function change(open: boolean, reason?: string) {
  if (props.open === undefined) ownOpen.value = open;
  emit('update:open', open);
  emit('open-change', open, reason);
}

async function run() {
  pending.value = true;
  try {
    emit('confirm');
    await props.action?.();
    change(false, 'programmatic');
  } finally {
    pending.value = false;
  }
}
</script>
