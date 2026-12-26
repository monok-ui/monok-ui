<script setup lang="ts">
defineProps<{
  description: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  taxLabel?: string;
}>();
</script>

<template>
  <article class="mk-cm-invoice">
    <div class="mk-cm-invoice-main">
      <span class="mk-cm-invoice-title">{{ description }}</span>
      <span class="mk-cm-invoice-meta">
        <span>Qty {{ quantity }}</span>
        <span>Unit {{ unitPrice }}</span>
      </span>
    </div>
    <div class="mk-cm-invoice-amounts">
      <span v-if="taxLabel" class="mk-cm-invoice-tax">{{ taxLabel }}</span>
      <strong class="mk-cm-invoice-total">{{ subtotal }}</strong>
    </div>
  </article>
</template>

<style src="./invoice-line-item.css"></style>
