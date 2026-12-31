<template>
  <scroll-view
    scroll-y
    :scroll-top="scrollTop"
    :class="part('message-list', 'root')"
    :style="listStyle"
    role="log"
    aria-live="polite"
    :aria-label="ariaLabel || theme.messages.messagesLabel"
  >
    <view :class="part('message-list', 'inner')">
      <slot />
      <view
        v-if="typing"
        :class="part('message', 'root', { from: 'other', typing: true, 'group-first': true, 'group-last': true })"
      >
        <view :class="part('message', 'bubble', { from: 'other', typing: true })">
          <view :class="part('message', 'typing-dot')" aria-hidden="true" />
          <view :class="part('message', 'typing-dot')" aria-hidden="true" />
          <view :class="part('message', 'typing-dot')" aria-hidden="true" />
          <text :class="part('message', 'typing-text')">{{ theme.messages.typingIndicator }}</text>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkMessageListProps {
  /** Shows an animated typing indicator bubble with a screen-reader label. */
  typing?: boolean;
  /** Accessible name for the conversation log. */
  ariaLabel?: string;
  /** Height of the scrollable conversation region. */
  height?: string;
  /** Optional scroll offset in pixels. */
  scrollTop?: number;
}

/** @slot default - Messages, as `mk-message`. New ones are not scrolled into view, so set `scrollTop`. */
const props = withDefaults(defineProps<MkMessageListProps>(), {
  typing: false,
  ariaLabel: undefined,
  height: '320px',
  scrollTop: 0,
});

const listStyle = computed(() => `height: ${props.height}; width: 100%;`);
</script>
