<script setup lang="ts">
defineProps<{
  planName: string;
  cadence: 'monthly' | 'annual';
  amountLabel: string;
  renewalDate: string;
  cardLast4: string;
}>();
</script>

<template>
  <article class="mk-cm-billing">
    <header class="mk-cm-billing-head">
      <strong class="mk-cm-billing-plan">{{ planName }}</strong>
      <span class="mk-cm-billing-cadence">{{ cadence === 'annual' ? 'Annual' : 'Monthly' }}</span>
    </header>
    <div class="mk-cm-billing-amount">{{ amountLabel }}</div>
    <div class="mk-cm-billing-meta">
      <span>Renews {{ renewalDate }}</span>
      <span>Card •••• {{ cardLast4.slice(-4) }}</span>
    </div>
  </article>
</template>
