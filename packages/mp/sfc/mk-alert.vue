<template>
  <view
    v-if="visible"
    :class="part('alert', 'root', { tone })"
    :role="tone === 'danger' || tone === 'warning' ? 'alert' : 'status'"
  >
    <view v-if="$slots.icon" :class="part('alert', 'icon')" aria-hidden="true">
      <slot name="icon" />
    </view>
    <view :class="part('alert', 'content')">
      <view v-if="title" :class="part('alert', 'title')">{{ title }}</view>
      <view v-if="description || $slots.default" :class="part('alert', 'description')">
        <slot>{{ description }}</slot>
      </view>
    </view>
    <view v-if="$slots.action" :class="part('alert', 'action')">
      <slot name="action" />
    </view>
    <view
      v-if="dismissible"
      :class="part('alert', 'close-trigger')"
      role="button"
      :aria-label="theme.messages.dismiss"
      @tap="onDismiss"
    >
      <view :class="part('alert', 'close-mark')" aria-hidden="true" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkAlertProps {
  /** Short heading of the alert. */
  title?: string;
  /** Supporting message text. */
  description?: string;
  /** Visual tone communicating urgency. */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  /** Shows a close button that hides the alert. */
  dismissible?: boolean;
}

withDefaults(defineProps<MkAlertProps>(), {
  title: undefined,
  description: undefined,
  tone: 'info',
  dismissible: false,
});

/**
 * @slot icon - Icon before the text. Without it the alert has none.
 * @slot default - Message in place of `description`.
 * @slot action - Action beside the message, such as a button.
 */
const emit = defineEmits<{
  /** The close button was tapped. The alert hides by itself. */
  (e: 'dismiss'): void
}>();
const visible = ref(true);

function onDismiss() {
  visible.value = false;
  emit('dismiss');
}
</script>
