<template>
  <view
    :class="part('card', 'root', { interactive, disabled })"
    :hover-class="interactive && !disabled ? 'mk-pressed' : 'none'"
    :role="interactive ? 'button' : undefined"
    @tap="onTap"
  >
    <view v-if="title || description || $slots.header || $slots.extra" :class="part('card', 'header')">
      <slot name="header">
        <view :class="part('card', 'headings')">
          <view v-if="title" :class="part('card', 'title')">{{ title }}</view>
          <view v-if="description" :class="part('card', 'description')">{{ description }}</view>
        </view>
        <view v-if="$slots.extra" :class="part('card', 'extra')">
          <slot name="extra" />
        </view>
      </slot>
    </view>
    <view :class="part('card', 'body')">
      <slot />
    </view>
    <view v-if="$slots.footer" :class="part('card', 'footer')">
      <slot name="footer" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export interface MkCardProps {
  /** Heading inside the card header. */
  title?: string;
  /** Supporting line under the title. */
  description?: string;
  /** Makes the whole card tappable. */
  interactive?: boolean;
  /** Disables tapping an interactive card. */
  disabled?: boolean;
}

/**
 * @slot header - Whole header, in place of `title`, `description` and the `extra` slot.
 * @slot extra - Controls at the end of the header row.
 * @slot default - Body of the card.
 * @slot footer - Content at the bottom of the card.
 */
const props = withDefaults(defineProps<MkCardProps>(), {
  title: undefined,
  description: undefined,
  interactive: false,
  disabled: false,
});

const emit = defineEmits<{
  /** The card was tapped. Fires only with `interactive`, and not while `disabled`. */
  (e: 'press'): void
}>();

function onTap() {
  if (!props.interactive || props.disabled) return;
  emit('press');
}
</script>
