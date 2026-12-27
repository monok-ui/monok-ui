<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkWheelDatePicker, MkWheelPicker } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const controlled = ref<Record<string, string>>({ n: '2' });

const columns = [
  {
    id: 'amount',
    label: 'Amount',
    suffix: 'kg',
    items: Array.from({ length: 10 }, (_, idx) => {
      const v = String(idx + 1);
      return { value: v, label: v, disabled: v === '3' };
    }),
  },
  {
    id: 'fruit',
    label: 'Fruit',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'apricot', label: 'Apricot' },
      { value: 'banana', label: 'Banana' },
      { value: 'cherry', label: 'Cherry', disabled: true },
      { value: 'date', label: 'Date' },
      { value: 'elderberry', label: 'Elderberry' },
    ],
  },
];

const numCols = [
  {
    id: 'n',
    label: 'Level',
    items: Array.from({ length: 10 }, (_, idx) => ({ value: String(idx + 1), label: String(idx + 1) })),
  },
];
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 20px; max-width: 420px; padding: 16px">
    <MkWheelPicker
      aria-label="Grocery wheel"
      :columns="columns"
      :default-value="{ amount: '1', fruit: 'apple' }"
      @update:model-value="add(`w:${$event.amount}-${$event.fruit}`)"
    />
    <div style="display: flex; align-items: center; gap: 12px">
      <MkWheelPicker
        aria-label="Controlled wheel"
        :columns="numCols"
        v-model="controlled"
        @update:model-value="add(`cw:${$event.n}`)"
      />
      <MkButton variant="surface" @click="controlled = { n: '8' }">Set to 8</MkButton>
    </div>
    <MkWheelDatePicker
      aria-label="Event date"
      mode="date"
      locale="en-US"
      default-value="2026-01-31"
      min="2026-01-01"
      max="2026-12-31"
      @update:model-value="add(`d:${$event}`)"
    />
    <MkWheelDatePicker
      aria-label="Event time 24h"
      mode="time"
      locale="de-DE"
      :minute-step="15"
      default-value="14:30"
      @update:model-value="add(`t:${$event}`)"
    />
    <MkWheelDatePicker
      aria-label="Event time 12h"
      mode="time"
      locale="en-US"
      :minute-step="15"
      default-value="14:30"
      @update:model-value="add(`t12:${$event}`)"
    />
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
