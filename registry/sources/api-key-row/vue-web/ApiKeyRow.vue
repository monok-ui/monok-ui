<script setup lang="ts">
import { computed, ref } from 'vue';
import './api-key-row.css';

const props = withDefaults(
  defineProps<{
    label: string;
    keyValue: string;
    lastUsed?: string;
    prefixChars?: number;
    suffixChars?: number;
    showRotate?: boolean;
    showRevoke?: boolean;
  }>(),
  {
    prefixChars: 7,
    suffixChars: 4,
    showRotate: false,
    showRevoke: false,
  }
);

const emit = defineEmits<{
  copy: [value: string];
  rotate: [];
  revoke: [];
}>();

const revealed = ref(false);
const copied = ref(false);

const displayKey = computed(() => {
  if (revealed.value) return props.keyValue;
  const p = Math.max(0, props.prefixChars);
  const s = Math.max(0, props.suffixChars);
  if (props.keyValue.length <= p + s) {
    return '•'.repeat(Math.max(8, props.keyValue.length));
  }
  return `${props.keyValue.substring(0, p)}••••••••${props.keyValue.substring(props.keyValue.length - s)}`;
});

async function handleCopy() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.keyValue);
    }
    copied.value = true;
    emit('copy', props.keyValue);
    setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    // Non-fatal in restricted clipboard contexts.
  }
}
</script>

<template>
  <div class="mk-cm-apikey-row" role="group" :aria-label="label">
    <div class="mk-cm-apikey-meta">
      <span class="mk-cm-apikey-label">{{ label }}</span>
      <span v-if="lastUsed" class="mk-cm-apikey-time">{{ lastUsed }}</span>
    </div>
    <div class="mk-cm-apikey-value-wrap">
      <code class="mk-cm-apikey-code">{{ displayKey }}</code>
    </div>
    <div class="mk-cm-apikey-actions">
      <button
        type="button"
        class="mk-cm-apikey-btn"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        {{ revealed ? 'Hide' : 'Reveal' }}
      </button>
      <button type="button" class="mk-cm-apikey-btn" @click="handleCopy">
        {{ copied ? 'Copied' : 'Copy' }}
      </button>
      <button v-if="showRotate" type="button" class="mk-cm-apikey-btn" @click="emit('rotate')">
        Rotate
      </button>
      <button
        v-if="showRevoke"
        type="button"
        class="mk-cm-apikey-btn mk-cm-apikey-btn--danger"
        @click="emit('revoke')"
      >
        Revoke
      </button>
    </div>
  </div>
</template>
