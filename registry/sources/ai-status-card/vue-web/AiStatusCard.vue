<script setup lang="ts">
import { computed } from 'vue';

export type AiAgentRunState = 'idle' | 'thinking' | 'running' | 'awaiting-approval' | 'completed' | 'failed';

const props = withDefaults(
  defineProps<{
    agentName: string;
    taskTitle: string;
    state: AiAgentRunState;
    latencyLabel?: string;
    tokenCount?: number;
    summary?: string;
  }>(),
  {
    latencyLabel: '—',
    tokenCount: 0,
    summary: '',
  }
);

const emit = defineEmits<{
  approve: [];
  cancel: [];
}>();

const labels: Record<AiAgentRunState, string> = {
  idle: 'Idle',
  thinking: 'Thinking',
  running: 'Running tools',
  'awaiting-approval': 'Approval needed',
  completed: 'Completed',
  failed: 'Failed',
};

const statusLabel = computed(() => labels[props.state]);
const formattedTokens = computed(() => `${props.tokenCount.toLocaleString()} tok`);
</script>

<template>
  <article
    class="mk-community-ai-card"
    data-scope="ai-status-card"
    :data-state="props.state"
    :aria-live="props.state === 'thinking' || props.state === 'running' ? 'polite' : 'off'"
  >
    <header class="mk-community-ai-card__header">
      <div>
        <p class="mk-community-ai-card__agent">{{ props.agentName }}</p>
        <h3 class="mk-community-ai-card__title">{{ props.taskTitle }}</h3>
      </div>
      <span class="mk-community-ai-card__badge" :data-state="props.state">
        <span class="mk-community-ai-card__dot" aria-hidden="true" />
        {{ statusLabel }}
      </span>
    </header>

    <p v-if="props.summary" class="mk-community-ai-card__summary">{{ props.summary }}</p>

    <footer class="mk-community-ai-card__meta">
      <span>{{ props.latencyLabel }}</span>
      <span>{{ formattedTokens }}</span>
    </footer>

    <div v-if="props.state === 'awaiting-approval'" class="mk-community-ai-card__actions">
      <button
        type="button"
        class="mk-community-ai-card__btn mk-community-ai-card__btn--primary"
        @click="emit('approve')"
      >
        Approve
      </button>
      <button type="button" class="mk-community-ai-card__btn" @click="emit('cancel')">
        Cancel
      </button>
    </div>
  </article>
</template>
