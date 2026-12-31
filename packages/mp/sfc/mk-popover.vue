<template>
  <mk-anchored
    :open="snapshot.open"
    :side="side"
    :align="align"
    :label="label"
    @press="send({ type: 'TOGGLE' })"
    @dismiss="send({ type: 'CLOSE' })"
  >
    <template #trigger><slot name="trigger" /></template>
    <view style="padding: 11px; font-size: 14px; line-height: 1.5"><slot /></view>
  </mk-anchored>
</template>

<script setup lang="ts">
import { createPopoverMachine } from '@monok-ui/core/popover';
import type { FloatingAlign, FloatingSide } from '@monok-ui/core/positioner';
import { useMachine } from './internal/shared';
import MkAnchored from './mk-anchored.vue';

export interface MkPopoverProps {
  /** Open state. Use with `v-model:open`. */
  open?: boolean;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the trigger. */
  align?: FloatingAlign;
  /** Accessible name of the panel. */
  label?: string;
}

/**
 * @slot trigger - Button that opens the popover.
 * @slot default - Content of the popover.
 */
const props = withDefaults(defineProps<MkPopoverProps>(), {
  open: undefined,
  side: 'bottom',
  align: 'start',
  label: undefined,
});
const emit = defineEmits<{
  /** The popover opened or closed. */
  (e: 'update:open', open: boolean): void
}>();

const { snapshot, send } = useMachine(createPopoverMachine, () => ({
  open: props.open,
  onOpenChange: (open: boolean) => emit('update:open', open),
}));
</script>
