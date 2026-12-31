<template>
  <view :class="part('list', 'root', { inset })">
    <view v-if="header || $slots.header" :class="part('list', 'header')">
      <slot name="header">{{ header }}</slot>
    </view>
    <view :class="part('list', 'rows')" role="list" :aria-label="ariaLabel || header">
      <slot />
    </view>
    <view v-if="footer || $slots.footer" :class="part('list', 'footer')">
      <slot name="footer">{{ footer }}</slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export interface MkListProps {
  /** Small text above the rows. Also names the list. */
  header?: string;
  /** Small text below the rows. */
  footer?: string;
  /** Puts the rows on a card with round corners. Otherwise they reach both edges. */
  inset?: boolean;
  /** Accessible name for the list. */
  ariaLabel?: string;
}

/**
 * @slot header - Content above the rows, in place of `header`. Pass `ariaLabel` too, so the list has a name.
 * @slot default - Rows of the list, as `mk-list-item`.
 * @slot footer - Content below the rows, in place of `footer`.
 */
withDefaults(defineProps<MkListProps>(), {
  header: undefined,
  footer: undefined,
  inset: true,
  ariaLabel: undefined,
});
</script>
