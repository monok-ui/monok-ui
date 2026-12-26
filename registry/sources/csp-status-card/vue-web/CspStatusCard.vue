<script setup lang="ts">
import '../react-web/csp-status-card.css';

defineProps<{
  policyName: string;
  strictSafe: boolean;
  findingCount: number;
}>();
</script>

<template>
  <article class="mk-csp-card" :data-safe="strictSafe ? 'true' : 'false'">
    <div class="mk-csp-card__head">
      <strong class="mk-csp-card__title">{{ policyName }}</strong>
      <span class="mk-csp-card__badge">{{ strictSafe ? 'STRICT' : `${findingCount} ISSUES` }}</span>
    </div>
    <p class="mk-csp-card__meta">
      {{ strictSafe ? 'No unsafe-inline, unsafe-eval, wildcard, or data: script rules.' : 'Review flagged directives before production deploy.' }}
    </p>
  </article>
</template>
