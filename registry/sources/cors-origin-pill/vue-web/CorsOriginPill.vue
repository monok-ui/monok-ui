<script setup lang="ts">
import '../react-web/cors-origin-pill.css';

defineProps<{
  origin: string;
  trusted: boolean;
  credentials?: boolean;
}>();
</script>

<template>
  <div
    class="mk-cors-pill"
    :data-trusted="trusted ? 'true' : 'false'"
    role="status"
    :aria-label="`${trusted ? 'Allowed' : 'Blocked'} origin ${origin}`"
  >
    <span class="mk-cors-pill__badge">{{ trusted ? 'ALLOW' : 'BLOCK' }}</span>
    <code class="mk-cors-pill__origin">{{ origin }}</code>
    <span v-if="credentials" class="mk-cors-pill__flag">credentials</span>
  </div>
</template>
