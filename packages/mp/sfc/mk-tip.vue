<template>
  <view v-if="inline && isOpen" :class="part('tip', 'panel', { inline: true })" role="region" :aria-label="title">
    <view :class="part('tip', 'body')">
      <view v-if="$slots.icon" :class="part('tip', 'icon')" aria-hidden="true">
        <slot name="icon" />
      </view>
      <view :class="part('tip', 'text')">
        <view v-if="title" :class="part('tip', 'title')">{{ title }}</view>
        <view v-if="description" :class="part('tip', 'description')">{{ description }}</view>
      </view>
    </view>
    <view
      :class="part('tip', 'close')"
      role="button"
      :aria-label="theme.messages.close"
      @tap="setOpen(false)"
    >
      <view :class="part('tip', 'close-mark')" aria-hidden="true" />
    </view>
    <view v-if="actions && actions.length > 0" :class="part('tip', 'actions')">
      <view
        v-for="action in actions"
        :key="action.id"
        :class="part('tip', 'action')"
        hover-class="mk-pressed"
        role="button"
        @tap="onAction(action)"
      >
        {{ action.label }}
      </view>
    </view>
  </view>
  <mk-anchored
    v-else-if="!inline"
    :open="isOpen"
    :side="side"
    :label="title"
    @press="setOpen(!isOpen)"
    @dismiss="setOpen(false)"
  >
    <template #trigger><slot name="target" /></template>
    <view :class="part('tip', 'panel', { floating: true })" role="region" :aria-label="title">
      <view :class="part('tip', 'body')">
        <view v-if="$slots.icon" :class="part('tip', 'icon')" aria-hidden="true">
          <slot name="icon" />
        </view>
        <view :class="part('tip', 'text')">
          <view v-if="title" :class="part('tip', 'title')">{{ title }}</view>
          <view v-if="description" :class="part('tip', 'description')">{{ description }}</view>
        </view>
      </view>
      <view
        :class="part('tip', 'close')"
        role="button"
        :aria-label="theme.messages.close"
        @tap.stop="setOpen(false)"
      >
        <view :class="part('tip', 'close-mark')" aria-hidden="true" />
      </view>
      <view v-if="actions && actions.length > 0" :class="part('tip', 'actions')">
        <view
          v-for="action in actions"
          :key="action.id"
          :class="part('tip', 'action')"
          hover-class="mk-pressed"
          role="button"
          @tap.stop="onAction(action)"
        >
          {{ action.label }}
        </view>
      </view>
    </view>
  </mk-anchored>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { FloatingSide } from '@monok-ui/core/positioner';
import { usePart, useTheme } from './internal/shared';
import MkAnchored from './mk-anchored.vue';

const part = usePart();
const theme = useTheme();

export interface MkTipAction {
  /** Action identifier. */
  id: string;
  /** Visible action label. */
  label: string;
  /** Callback run when this action is tapped. */
  onSelect?: () => void;
}

export interface MkTipProps {
  /** Short heading of the hint. */
  title?: string;
  /** Supporting explanation text. */
  description?: string;
  /** Action buttons shown below the text. */
  actions?: readonly MkTipAction[];
  /** Controlled open state. Use with `v-model:open`. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Preferred side relative to the target. */
  side?: FloatingSide;
  /** Renders as a plain card inside the page instead of floating. */
  inline?: boolean;
}

/**
 * @slot icon - Icon before the text.
 * @slot target - The element the tip points at. A tap on it opens or closes the tip. Unused with `inline`.
 */
const props = withDefaults(defineProps<MkTipProps>(), {
  title: undefined,
  description: undefined,
  actions: undefined,
  open: undefined,
  defaultOpen: true,
  side: 'bottom',
  inline: false,
});

const emit = defineEmits<{
  /** The tip opened or closed. */
  (e: 'update:open', open: boolean): void;
  /** An action was tapped. Fires after its own `onSelect`. The tip stays open. */
  (e: 'action', id: string): void;
}>();

const ownOpen = ref(props.defaultOpen);
const isOpen = computed(() => props.open ?? ownOpen.value);

function setOpen(next: boolean) {
  if (props.open === undefined) ownOpen.value = next;
  emit('update:open', next);
}

function onAction(action: MkTipAction) {
  action.onSelect?.();
  emit('action', action.id);
}
</script>
