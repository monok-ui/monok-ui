<script setup lang="ts">
import { computed } from 'vue';
import './feature-flag-row.css';

const props = withDefaults(
  defineProps<{
    keyName: string;
    description?: string;
    enabled: boolean;
    rolloutPercent?: number;
    environment?: string;
  }>(),
  {
    rolloutPercent: 100,
    environment: 'Production',
  }
);

const emit = defineEmits<{ toggle: [next: boolean] }>();
const safePct = computed(() =>
  Number.isFinite(props.rolloutPercent)
    ? Math.min(100, Math.max(0, Math.round(props.rolloutPercent)))
    : 100
);
</script>

<template>
  <div class="mk-cm-flag" role="group" :aria-label="keyName">
    <div class="mk-cm-flag-meta">
      <div class="mk-cm-flag-top">
        <code class="mk-cm-flag-key">{{ keyName }}</code>
        <span class="mk-cm-flag-pill">{{ environment }}</span>
        <span class="mk-cm-flag-pill">{{ safePct }}%</span>
      </div>
      <p v-if="description" class="mk-cm-flag-desc">{{ description }}</p>
    </div>
    <button
      type="button"
      role="switch"
      :aria-checked="enabled"
      :aria-label="'Toggle ' + keyName"
      class="mk-cm-flag-switch"
      :data-checked="enabled ? 'true' : 'false'"
      @click="emit('toggle', !enabled)"
    >
      {{ enabled ? 'On' : 'Off' }}
    </button>
  </div>
</template>
