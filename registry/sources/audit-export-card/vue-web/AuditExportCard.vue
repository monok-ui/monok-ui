<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    rowCount: number;
    format?: 'CSV' | 'JSONL';
    formulaSafe?: boolean;
    retentionLabel?: string;
    showAction?: boolean;
    disabled?: boolean;
  }>(),
  { format: 'CSV', formulaSafe: true, showAction: false, disabled: false }
);

const emit = defineEmits<{
  export: [];
}>();

const safeRows = computed(() =>
  Number.isFinite(props.rowCount) && props.rowCount >= 0 ? Math.floor(props.rowCount) : 0
);
</script>

<template>
  <article class="mk-cm-audit">
    <header class="mk-cm-audit-head">
      <span class="mk-cm-audit-title">{{ title }}</span>
      <span class="mk-cm-audit-badge">
        {{ format }}<template v-if="format === 'CSV' && formulaSafe"> · Formula-safe</template>
      </span>
    </header>
    <div class="mk-cm-audit-meta">
      <span>{{ safeRows.toLocaleString() }} events</span>
      <span v-if="retentionLabel">{{ retentionLabel }}</span>
    </div>
    <div v-if="showAction" class="mk-cm-audit-actions">
      <button type="button" class="mk-cm-audit-btn" :disabled="disabled" @click="emit('export')">
        Export {{ format }}
      </button>
    </div>
  </article>
</template>
