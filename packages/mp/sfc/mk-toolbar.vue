<template>
  <view
    :class="rootClass"
    role="toolbar"
    :aria-label="ariaLabel || theme.messages.toolbarLabel"
  >
    <block v-for="(entry, index) in items" :key="index">
      <view v-if="entry === 'spacer'" :class="part('toolbar', 'spacer')" aria-hidden="true" />
      <view v-else-if="Array.isArray(entry)" :class="part('toolbar', 'group')" role="group">
        <view
          v-for="item in entry"
          :key="item.id"
          :class="itemClass(item)"
          :hover-class="item.disabled ? 'none' : 'mk-pressed'"
          :hover-start-time="0"
          :hover-stay-time="90"
          role="button"
          :aria-disabled="Boolean(item.disabled)"
          :aria-pressed="item.pressed === undefined ? undefined : item.pressed"
          :aria-label="item.label"
          @tap="onSelect(item)"
        >
          <view v-if="$slots.icon" :class="part('toolbar', 'icon')" aria-hidden="true">
            <slot name="icon" :item="item" />
          </view>
          <text v-if="!$slots.icon">{{ item.label }}</text>
        </view>
      </view>
      <slot v-else-if="entry.slot === 'extra'" name="extra" />
    </block>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its accessible name when the `icon` slot gives it an icon. */
  label: string;
  /** Route path for link items. */
  href?: string;
  /** Disables interaction on the button. */
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
  /** Runs when this button is selected. */
  onSelect?: () => void;
}

/** Buttons that share one piece of glass, `'spacer'` for the room between, or `{ slot: 'extra' }`. */
export type MkToolbarEntry = readonly MkToolbarItem[] | 'spacer' | { slot: string };

export interface MkToolbarProps {
  /** What is in the bar, in order. */
  items: readonly MkToolbarEntry[];
  /** Fixes the bar to an edge of the screen. */
  placement?: 'top' | 'bottom';
  /** Accessible name for the toolbar. */
  ariaLabel?: string;
}

/**
 * @slot icon - Icon of each button, in place of its text. Use `item.id` to pick it.
 * @slot extra - Content of your own, shown where `items` holds `{ slot: 'extra' }`.
 */
const props = withDefaults(defineProps<MkToolbarProps>(), {
  placement: undefined,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** A button was tapped. Fires after its own `onSelect`. The bar does not open `href`, so do that here. */
  (e: 'select', id: string): void
}>();

const rootClass = computed(() =>
  part('toolbar', 'root', { placement: props.placement })
);

const itemClass = (item: MkToolbarItem) =>
  part('toolbar', 'item', {
    disabled: item.disabled,
    pressed: item.pressed === true,
  });

const onSelect = (item: MkToolbarItem) => {
  if (item.disabled) return;
  item.onSelect?.();
  emit('select', item.id);
};
</script>
