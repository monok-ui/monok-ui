<script setup lang="ts">
withDefaults(
  defineProps<{
    device: string;
    browser?: string;
    location: string;
    lastActive: string;
    isCurrent?: boolean;
  }>(),
  { isCurrent: false }
);

const emit = defineEmits<{
  signOut: [];
}>();
</script>

<template>
  <article class="mk-cm-session" :data-current="isCurrent ? 'true' : undefined">
    <div class="mk-cm-session-main">
      <span class="mk-cm-session-device">
        {{ device }}<template v-if="browser"> · {{ browser }}</template>
      </span>
      <span class="mk-cm-session-meta">
        <span>{{ location }}</span>
        <time>{{ lastActive }}</time>
      </span>
    </div>
    <div class="mk-cm-session-actions">
      <span v-if="isCurrent" class="mk-cm-session-badge">Current</span>
      <button v-else type="button" class="mk-cm-session-btn" @click="emit('signOut')">
        Sign out
      </button>
    </div>
  </article>
</template>

<style src="./session-device-row.css"></style>
