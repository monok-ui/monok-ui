<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string;
    price: string;
    period?: string;
    description?: string;
    features: readonly string[];
    ctaLabel: string;
    highlighted?: boolean;
    badge?: string;
  }>(),
  {
    period: '/ month',
    highlighted: false,
    badge: 'Recommended',
  }
);

const emit = defineEmits<{
  (e: 'select'): void;
}>();
</script>

<template>
  <article class="mk-community-pricing" :data-highlighted="highlighted ? 'true' : undefined">
    <header class="mk-community-pricing__header">
      <h3 class="mk-community-pricing__name">{{ name }}</h3>
      <span v-if="highlighted" class="mk-community-pricing__badge">{{ badge }}</span>
    </header>

    <div class="mk-community-pricing__price-row">
      <span class="mk-community-pricing__price">{{ price }}</span>
      <span v-if="period" class="mk-community-pricing__period">{{ period }}</span>
    </div>

    <p v-if="description" class="mk-community-pricing__desc">{{ description }}</p>

    <ul class="mk-community-pricing__features">
      <li v-for="(feature, idx) in features" :key="idx" class="mk-community-pricing__feature">
        <span aria-hidden="true" class="mk-community-pricing__check">✓</span>
        <span>{{ feature }}</span>
      </li>
    </ul>

    <button type="button" class="mk-community-pricing__cta" @click="emit('select')">
      {{ ctaLabel }}
    </button>
  </article>
</template>
