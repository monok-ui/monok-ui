<script setup lang="ts">
withDefaults(
  defineProps<{
    planName: string;
    usageLabel: string;
    upgradeLabel?: string;
  }>(),
  { upgradeLabel: 'Upgrade plan' }
);

const emit = defineEmits<{ upgrade: [] }>();
</script>

<template>
  <aside class="mk-cm-quota-banner" role="status">
    <div class="mk-cm-quota-banner-meta">
      <strong>{{ planName }} quota</strong>
      <span class="mk-cm-quota-banner-sub">{{ usageLabel }}</span>
    </div>
    <button type="button" class="mk-cm-quota-banner-btn" @click="emit('upgrade')">
      {{ upgradeLabel }}
    </button>
  </aside>
</template>

<style src="./quota-banner.css"></style>
