<script setup lang="ts">
import { ref } from 'vue';
import { MkTable, type SortState, type VueTableColumn } from '@monok-style/vue';
import { useLog } from '../log';

interface ItemRow {
  id: string;
  name: string;
  qty: number;
  status: string;
}

const { log, add } = useLog();
const selected = ref<string[]>(['r1']);
const items: ItemRow[] = [
  { id: 'r1', name: 'Notebook', qty: 100, status: 'In stock' },
  { id: 'r2', name: 'Pencil', qty: 12, status: 'Low' },
  { id: 'r3', name: 'Eraser', qty: 5, status: 'In stock' },
];
const columns: VueTableColumn<ItemRow>[] = [
  { id: 'name', header: 'Item', accessor: (r) => r.name, sortable: true },
  { id: 'qty', header: 'Quantity', accessor: (r) => r.qty, sortable: true, align: 'end' },
  { id: 'status', header: 'Status', accessor: (r) => r.status },
];
const wideRows = Array.from({ length: 8 }, (_, idx) => ({
  id: `m-${idx}`,
  service: `Service ${idx + 1}`,
  region: 'us-east-1',
  requests: (idx + 1) * 1250,
  latency: `${20 + idx * 5} ms`,
  uptime: '99.98%',
}));
const wideColumns: VueTableColumn<(typeof wideRows)[number]>[] = [
  { id: 'service', header: 'Service', accessor: (r) => r.service },
  { id: 'region', header: 'Region', accessor: (r) => r.region },
  { id: 'requests', header: 'Requests', accessor: (r) => r.requests, align: 'end' },
  { id: 'latency', header: 'Latency', accessor: (r) => r.latency, align: 'end' },
  { id: 'uptime', header: 'Uptime', accessor: (r) => r.uptime, align: 'end' },
];
const rowKey = (r: { id: string }) => r.id;
const onSort = (next: SortState) => add(`sort:${next.columnId ?? 'none'}:${next.direction ?? 'none'}`);
const onSelect = (keys: string[]) => {
  selected.value = keys;
  add(`sel:${keys.join(',')}`);
};
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 24px; max-width: 640px; padding: 16px">
    <MkTable
      caption="Inventory"
      :columns="columns"
      :rows="items"
      :row-key="rowKey"
      :selected-keys="selected"
      @update:selected-keys="onSelect"
      @update:sort="onSort"
    />

    <MkTable
      caption="Metrics"
      :columns="wideColumns"
      :rows="wideRows"
      :row-key="rowKey"
      style="max-inline-size: 320px; max-block-size: 180px"
      @update:selected-keys="add(`metrics:${$event.length}`)"
    />

    <MkTable
      caption="Empty inventory"
      :columns="columns"
      :rows="[]"
      :row-key="rowKey"
      empty="Nothing in stock"
    />

    <MkTable
      caption="Loading inventory"
      :columns="columns"
      :rows="[]"
      :row-key="rowKey"
      loading
    />

    <MkTable
      id="by-position"
      aria-label="By position"
      :columns="columns"
      :rows="items"
      :row-key="(_, index) => String(index)"
      :default-selected-keys="['0']"
    />

    <output data-testid="log">{{ log }}</output>
  </div>
</template>
