<template>
  <view :class="[theme.classes, part('toast', 'viewport')]" aria-live="polite">
    <view
      v-for="item in snapshot.items"
      :key="item.id"
      :class="part('toast', 'item', { tone: item.tone })"
      :role="item.tone === 'error' ? 'alert' : 'status'"
    >
      <view :class="part('toast', 'text')">
        <text style="font-weight: 600">{{ item.title }}</text>
        <text v-if="item.description" :class="part('field', 'description')">{{ item.description }}</text>
      </view>
      <view v-if="actionLabel(item.id)" :class="part('toast', 'action')" role="button" @tap="onAction(item.id)">
        {{ actionLabel(item.id) }}
      </view>
      <view
        :class="part('toast', 'close-trigger')"
        role="button"
        :aria-label="theme.messages.dismiss"
        @tap="dismiss(item.id)"
      >
        ×
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onScopeDispose, shallowRef } from 'vue';
import { usePart, useTheme } from './internal/shared';
import { getToastAction, getToastQueue } from './toast';

const part = usePart();

const theme = useTheme();
const queue = getToastQueue();
const snapshot = shallowRef(queue.getSnapshot());
onScopeDispose(
  queue.subscribe((next) => {
    snapshot.value = next;
  })
);

const actionLabel = (id: string) => getToastAction(id)?.label ?? '';
const dismiss = (id: string) => queue.send({ type: 'DISMISS', id });
const onAction = (id: string) => {
  getToastAction(id)?.onClick();
  dismiss(id);
};
</script>
