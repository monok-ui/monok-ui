<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    directive: string;
    mode: 'enforcing' | 'report-only';
    usesNonce?: boolean;
    violationCount?: number;
  }>(),
  { usesNonce: true, violationCount: 0 }
);

const safeCount = computed(() =>
  Number.isFinite(props.violationCount) && props.violationCount >= 0 ? Math.floor(props.violationCount) : 0
);
</script>

<template>
  <article class="mk-cm-csp" :data-mode="mode">
    <div class="mk-cm-csp-head">
      <code class="mk-cm-csp-dir">{{ directive }}</code>
      <span class="mk-cm-csp-mode">{{ mode }}</span>
    </div>
    <div class="mk-cm-csp-meta">
      <span>{{ usesNonce ? 'Strict nonce enabled' : 'Static allowlist' }}</span>
      <span>{{ safeCount }} violations</span>
    </div>
  </article>
</template>
