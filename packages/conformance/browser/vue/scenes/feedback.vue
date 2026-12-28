<script setup lang="ts">
import { ref } from 'vue';
import {
  MkButton,
  MkNotification,
  MkPageControl,
  MkPullToRefresh,
} from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const galleryPage = ref(5);
const refreshCount = ref(0);
const bannerOpen = ref(false);
const timedOpen = ref(false);

const handleRefresh = async () => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  refreshCount.value += 1;
  add(`refresh:${refreshCount.value}`);
};
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px">
    <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px">
      <MkPageControl
        aria-label="Onboarding pages"
        :count="5"
        :default-page="1"
        @update:page="add(`pc:${$event}`)"
      />
      <MkPageControl
        aria-label="Gallery pages"
        :count="12"
        :page="galleryPage"
        @update:page="(next: number) => { galleryPage = next; add(`gallery:${next}`); }"
      />
    </div>

    <MkPullToRefresh
      data-testid="ptr-area"
      :on-refresh="handleRefresh"
      style="height: 200px; border-radius: 16px; border: 1px solid rgba(128,128,128,0.25)"
    >
      <div style="height: 360px; padding: 16px">
        <p style="margin: 0">Pull down to refresh ({{ refreshCount }})</p>
      </div>
    </MkPullToRefresh>

    <div style="display: flex; gap: 8px">
      <MkButton @click="bannerOpen = true">Show banner</MkButton>
      <MkButton variant="surface" @click="timedOpen = true">Show timed</MkButton>
    </div>

    <MkNotification
      v-model:open="bannerOpen"
      title="New message"
      description="Dinner at 7?"
      time="Now"
      :duration-ms="0"
      :on-press="() => add('notif:press')"
    >
      <template #icon>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </template>
    </MkNotification>

    <MkNotification
      v-model:open="timedOpen"
      title="Timed update"
      description="Closes automatically."
      :duration-ms="1200"
    />

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
