<script setup lang="ts">
import { ref } from 'vue';
import './env-var-row.css';

const props = withDefaults(
  defineProps<{
    name: string;
    value: string;
    scope?: string;
    secret?: boolean;
    showDelete?: boolean;
  }>(),
  {
    scope: 'Production',
    secret: true,
    showDelete: false,
  }
);

const emit = defineEmits<{ copy: [value: string]; remove: [] }>();
const revealed = ref(!props.secret);
const copied = ref(false);

async function handleCopy() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.value);
    }
    copied.value = true;
    emit('copy', props.value);
    setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    // Non-fatal in restricted clipboard contexts.
  }
}
</script>

<template>
  <div class="mk-cm-env-row" role="group" :aria-label="name">
    <div class="mk-cm-env-meta">
      <code class="mk-cm-env-name">{{ name }}</code>
      <span class="mk-cm-env-scope">{{ scope }}</span>
    </div>
    <code class="mk-cm-env-val">{{ revealed ? value : '••••••••••••' }}</code>
    <div class="mk-cm-env-actions">
      <button
        v-if="secret"
        type="button"
        class="mk-cm-env-btn"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        {{ revealed ? 'Hide' : 'Show' }}
      </button>
      <button type="button" class="mk-cm-env-btn" @click="handleCopy">
        {{ copied ? 'Copied' : 'Copy' }}
      </button>
      <button
        v-if="showDelete"
        type="button"
        class="mk-cm-env-btn mk-cm-env-btn--danger"
        @click="emit('remove')"
      >
        Delete
      </button>
    </div>
  </div>
</template>
