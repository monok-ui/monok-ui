<script setup lang="ts">
import { computed } from 'vue';
import './empty-onboarding.css';

interface OnboardingStep {
  id: string;
  label: string;
  completed?: boolean;
}

const props = withDefaults(
  defineProps<{
    title: string;
    description: string;
    steps?: OnboardingStep[];
    primaryLabel?: string;
    secondaryLabel?: string;
  }>(),
  {
    steps: () => [],
    primaryLabel: 'Get started',
  }
);

const emit = defineEmits<{
  primary: [];
  secondary: [];
}>();

const completedCount = computed(() => props.steps.filter((s) => s.completed).length);
</script>

<template>
  <section class="mk-cm-onboarding" :aria-label="title">
    <h2 class="mk-cm-onboarding-title">{{ title }}</h2>
    <p class="mk-cm-onboarding-desc">{{ description }}</p>

    <div v-if="steps.length > 0" class="mk-cm-onboarding-progress">
      <div class="mk-cm-onboarding-progress-meta">
        {{ completedCount }} of {{ steps.length }} complete
      </div>
      <ol class="mk-cm-onboarding-steps">
        <li
          v-for="step in steps"
          :key="step.id"
          class="mk-cm-onboarding-step"
          :data-completed="step.completed ? 'true' : 'false'"
        >
          <span class="mk-cm-onboarding-dot" aria-hidden="true">
            {{ step.completed ? '✓' : '•' }}
          </span>
          <span>{{ step.label }}</span>
        </li>
      </ol>
    </div>

    <div class="mk-cm-onboarding-actions">
      <button type="button" class="mk-cm-onboarding-btn-primary" @click="emit('primary')">
        {{ primaryLabel }}
      </button>
      <button
        v-if="secondaryLabel"
        type="button"
        class="mk-cm-onboarding-btn-secondary"
        @click="emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
    </div>
  </section>
</template>
