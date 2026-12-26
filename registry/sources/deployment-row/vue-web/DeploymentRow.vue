<script setup lang="ts">
defineProps<{
  environment: 'prod' | 'staging' | 'preview';
  branch: string;
  commitSha: string;
  status: 'building' | 'ready' | 'failed';
  durationLabel: string;
}>();

const emit = defineEmits<{ rollback: [] }>();
</script>

<template>
  <article class="mk-cm-deploy" :data-status="status">
    <div class="mk-cm-deploy-main">
      <span class="mk-cm-deploy-env">{{ environment }}</span>
      <strong>{{ branch }}</strong>
      <code>{{ commitSha.slice(0, 7) }}</code>
    </div>
    <div class="mk-cm-deploy-meta">
      <span class="mk-cm-deploy-status" :data-status="status">{{ status }}</span>
      <span>{{ durationLabel }}</span>
      <button v-if="status === 'ready'" type="button" class="mk-cm-deploy-btn" @click="emit('rollback')">
        Rollback
      </button>
    </div>
  </article>
</template>

<style src="./deployment-row.css"></style>
