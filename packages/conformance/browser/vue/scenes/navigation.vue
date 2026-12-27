<script setup lang="ts">
import { ref } from 'vue';
import { MkAccordion, MkBreadcrumb, MkPagination, MkStepper } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const openMulti = ref<string[]>(['m1']);
const page = ref(3);

const accordionItems = [
  { value: 'one', title: 'Shipping', content: 'Orders ship within two days.' },
  { value: 'two', title: 'Unavailable', content: 'Hidden disabled section.', disabled: true },
  { value: 'three', title: 'Returns', content: 'Returns are free for 30 days.' },
];
const multiItems = [
  { value: 'm1', title: 'First multi', content: 'First open content.' },
  { value: 'm2', title: 'Second multi' },
];
const breadcrumbItems = [
  { label: 'Home', href: '#home', onClick: () => add('home') },
  { label: 'Docs', href: '#docs' },
  { label: 'Components', href: '#components' },
  { label: 'Navigation', href: '#navigation' },
  { label: 'Breadcrumb' },
];
const steps = [
  { id: 'account', label: 'Account', description: 'Basic details' },
  { id: 'billing', label: 'Billing', description: 'Payment method' },
  { id: 'review', label: 'Review', description: 'Confirm order' },
];
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 24px; max-width: 640px; padding: 16px">
    <MkAccordion
      id="faq"
      :heading-level="2"
      :default-value="['one']"
      :items="accordionItems"
      @update:model-value="add(`acc:${$event.join('+')}`)"
    />

    <MkAccordion
      multiple
      v-model="openMulti"
      :items="multiItems"
      @update:model-value="add(`multi:${$event.join('+')}`)"
    >
      <template #m2><a href="#more" style="color: inherit">Read more</a></template>
    </MkAccordion>

    <MkBreadcrumb :items="breadcrumbItems" :max-items="3">
      <template #link="{ item, props }">
        <a v-bind="props" data-custom-link="true">{{ item.label }}</a>
      </template>
    </MkBreadcrumb>

    <MkPagination
      :total-items="120"
      :page-size="10"
      :default-page="2"
      @update:page="add(`page:${$event}`)"
    />

    <MkPagination
      aria-label="Linked pagination"
      :total-items="50"
      :page-size="10"
      :page="page"
      :get-href="(num: number) => `#page-${num}`"
      @update:page="page = $event; add(`linked:${$event}`)"
    />

    <MkStepper
      :steps="steps"
      :current="1"
      @step-click="(index: number, step: { id: string }) => add(`step:${index}:${step.id}`)"
    />

    <MkStepper
      aria-label="Vertical progress"
      orientation="vertical"
      :steps="steps"
      :current="2"
    />

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
