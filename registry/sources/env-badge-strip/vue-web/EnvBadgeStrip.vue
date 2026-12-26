<script setup lang="ts">
import { computed } from 'vue';
import '../react-web/env-badge-strip.css';

const props = defineProps<{
  env: 'dev' | 'staging' | 'production';
  commitSha?: string;
  region?: string;
}>();

const LABELS: Record<'dev' | 'staging' | 'production', string> = {
  dev: 'DEV',
  staging: 'STAGING',
  production: 'PROD',
};

const shortSha = computed(() => (props.commitSha ? props.commitSha.slice(0, 7) : ''));
</script>

<template>
  <div
    class="mk-env-strip"
    :data-env="props.env"
    role="status"
    :aria-label="`Environment ${LABELS[props.env]}`"
  >
    <span class="mk-env-strip__pill">{{ LABELS[props.env] }}</span>
    <span v-if="props.region" class="mk-env-strip__meta">{{ props.region }}</span>
    <code v-if="shortSha" class="mk-env-strip__sha">{{ shortSha }}</code>
  </div>
</template>
