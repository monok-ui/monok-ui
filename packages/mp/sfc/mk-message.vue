<template>
  <view
    :class="part('message', 'root', { from, 'group-first': groupFirst, 'group-last': groupLast })"
  >
    <view v-if="avatar || $slots.avatar" :class="part('message', 'avatar')">
      <slot name="avatar">{{ avatar }}</slot>
    </view>
    <view :class="part('message', 'body')">
      <text v-if="author" :class="part('message', 'author')">{{ author }}</text>
      <view :class="part('message', 'bubble', { from })">
        <slot />
      </view>
      <view v-if="time || status" :class="part('message', 'meta')">
        <text v-if="time" :class="part('message', 'time')">{{ time }}</text>
        <text v-if="status" :class="part('message', 'status')">{{ status }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { usePart } from './internal/shared';

const part = usePart();

export type MkMessageFrom = 'me' | 'other';

export interface MkMessageProps {
  /** Sender side for alignment, color, and grouping. */
  from: MkMessageFrom;
  /** Optional sender name shown above the bubble. */
  author?: string;
  /** Optional avatar text when not using the `avatar` slot. */
  avatar?: string;
  /** Optional timestamp shown under the bubble. */
  time?: string;
  /** Optional delivery status shown under the bubble. */
  status?: string;
  /** Marks the first bubble in a sender group. */
  groupFirst?: boolean;
  /** Marks the last bubble in a sender group. */
  groupLast?: boolean;
}

/**
 * @slot avatar - Avatar beside the bubble, in place of the text in `avatar`.
 * @slot default - Content of the bubble.
 */
withDefaults(defineProps<MkMessageProps>(), {
  author: undefined,
  avatar: undefined,
  time: undefined,
  status: undefined,
  groupFirst: true,
  groupLast: true,
});
</script>
