<script setup lang="ts">
import { computed, ref } from 'vue';
import './webhook-delivery-row.css';

const props = defineProps<{
  event: string;
  statusCode: number;
  latencyMs: number;
  timestamp: string;
  payloadPreview?: string;
  showRetry?: boolean;
}>();

const emit = defineEmits<{ retry: [] }>();
const expanded = ref(false);
const ok = computed(() => props.statusCode >= 200 && props.statusCode < 300);
const tone = computed(() =>
  ok.value ? 'success' : props.statusCode >= 400 ? 'danger' : 'warning'
);
</script>

<template>
  <article class="mk-cm-webhook-row" :data-tone="tone">
    <div class="mk-cm-webhook-main">
      <span class="mk-cm-webhook-status" :data-tone="tone">{{ statusCode }}</span>
      <div class="mk-cm-webhook-meta">
        <code class="mk-cm-webhook-event">{{ event }}</code>
        <span class="mk-cm-webhook-sub">{{ latencyMs }}ms · {{ timestamp }}</span>
      </div>
      <div class="mk-cm-webhook-actions">
        <button
          v-if="payloadPreview"
          type="button"
          class="mk-cm-webhook-btn"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          {{ expanded ? 'Hide payload' : 'Payload' }}
        </button>
        <button
          v-if="!ok && showRetry"
          type="button"
          class="mk-cm-webhook-btn"
          @click="emit('retry')"
        >
          Retry
        </button>
      </div>
    </div>
    <pre v-if="expanded && payloadPreview" class="mk-cm-webhook-pre">{{ payloadPreview }}</pre>
  </article>
</template>
