<template>
  <mk-anchored :open="snapshot.open" :side="side" :align="align" tooltip @hold="onHold">
    <template #trigger><slot /></template>
    <text>{{ content }}</text>
  </mk-anchored>
</template>

<script setup lang="ts">
import { createTooltipMachine } from '@monok-ui/core/tooltip';
import type { FloatingAlign, FloatingSide } from '@monok-ui/core/positioner';
import { useMachine } from './internal/shared';
import MkAnchored from './mk-anchored.vue';

export interface MkTooltipProps {
  /** Short text, shown on a long press. Never the only copy of important information. */
  content: string;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the element. */
  align?: FloatingAlign;
  /** How long the tooltip stays, in milliseconds. */
  durationMs?: number;
}

/** @slot default - The element the tooltip describes. A long press on it shows the tooltip. */
const props = withDefaults(defineProps<MkTooltipProps>(), {
  side: 'top',
  align: 'center',
  durationMs: 1800,
});

const { snapshot, send } = useMachine(createTooltipMachine, () => ({
  closeDelayMs: props.durationMs,
}));
const onHold = () => {
  send({ type: 'OPEN_NOW' });
  send({ type: 'POINTER_LEAVE' });
};
</script>
