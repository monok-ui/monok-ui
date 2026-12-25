<script setup lang="ts">
import { computed } from 'vue';
import './activity-feed-item.css';

const props = withDefaults(
  defineProps<{
    actor: string;
    initials?: string;
    avatarColor?: string;
    action: string;
    target?: string;
    timestamp: string;
    tone?: 'neutral' | 'success' | 'warning' | 'danger';
    detail?: string;
  }>(),
  {
    avatarColor: '#1d4ed8',
    tone: 'neutral',
  }
);

const badgeText = computed(() => {
  if (props.initials) return props.initials;
  const parts = props.actor.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return Array.from(parts[0]!).slice(0, 2).join('').toUpperCase();
  return `${Array.from(parts[0]!)[0] ?? ''}${Array.from(parts[parts.length - 1]!)[0] ?? ''}`.toUpperCase();
});
</script>

<template>
  <article class="mk-community-activity" :data-tone="tone">
    <span
      class="mk-community-activity__avatar"
      aria-hidden="true"
      :style="{ backgroundColor: avatarColor }"
    >
      {{ badgeText }}
    </span>
    <div class="mk-community-activity__body">
      <div class="mk-community-activity__headline">
        <strong class="mk-community-activity__actor">{{ actor }}</strong>
        <span class="mk-community-activity__action">{{ action }}</span>
        <span v-if="target" class="mk-community-activity__target">{{ target }}</span>
        <time class="mk-community-activity__time">{{ timestamp }}</time>
      </div>
      <p v-if="detail" class="mk-community-activity__detail">{{ detail }}</p>
    </div>
  </article>
</template>
