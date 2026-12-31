<template>
  <view :class="part('table', 'container')" role="region" :aria-label="caption || theme.messages.tableScrollRegion">
    <view v-if="caption" :class="part('table', 'caption')">{{ caption }}</view>
    <view :class="part('table', 'root')" role="table" :aria-label="caption" :aria-busy="loading">
      <view :class="part('table', 'head')" role="rowgroup">
        <view :class="part('table', 'row')" role="row">
          <view v-if="selectable" :class="part('table', 'selection-cell')" role="columnheader">
            <mk-checkbox
              :model-value="hasRows && selection.headerChecked"
              :disabled="!hasRows"
              :aria-label="theme.messages.selectAll"
              @change="onToggleAll"
            />
          </view>
          <view
            v-for="column in headers"
            :key="column.id"
            :class="part('table', 'header-cell', { align: column.align, sortable: column.sortable })"
            role="columnheader"
            :aria-sort="column.sortable ? sortAriaValue(column.direction) : undefined"
          >
            <view
              v-if="column.sortable"
              :class="part('table', 'sort-button', { direction: column.direction || undefined })"
              hover-class="mk-pressed"
              role="button"
              @tap="onSort(column.id)"
            >
              <text>{{ column.header }}</text>
              <view :class="part('table', 'sort-indicator')" aria-hidden="true">
                <view :class="part('table', 'sort-mark', { direction: column.direction || 'none' })" />
              </view>
            </view>
            <text v-else>{{ column.header }}</text>
          </view>
        </view>
      </view>
      <view v-if="hasRows" :class="part('table', 'body')" role="rowgroup">
        <view
          v-for="entry in body"
          :key="entry.key"
          :class="part('table', 'row', { selected: entry.selected })"
          role="row"
          :aria-selected="selectable ? entry.selected : undefined"
        >
          <view v-if="selectable" :class="part('table', 'selection-cell')" role="cell">
            <mk-checkbox :model-value="entry.selected" :aria-label="entry.name" @change="onToggleRow(entry.key, $event)" />
          </view>
          <view
            v-for="cell in entry.cells"
            :key="cell.column.id"
            :class="part('table', 'cell', { align: cell.column.align || 'start' })"
            role="cell"
          >
            <slot name="cell" :row="entry.row" :column="cell.column" :value="cell.value" :index="entry.index">{{ cell.text }}</slot>
          </view>
        </view>
      </view>
    </view>
    <view v-if="loading" :class="part('table', 'status-cell')">
      <view :class="part('table', 'loading')">
        <mk-spinner size="sm" show-label />
      </view>
    </view>
    <view v-else-if="!hasRows" :class="part('table', 'status-cell')">
      <slot name="empty">{{ empty || theme.messages.empty }}</slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatMessage, formatNumber } from '@monok-ui/core/i18n';
import {
  arrangeTableRows,
  computeTableSelection,
  formatTableValue,
  nextSortState,
  sortAriaValue,
  toggleAllTableRows,
  toggleTableRow,
  type SortState,
} from '@monok-ui/core/table-sort';
import { usePart, useTheme } from './internal/shared';
import MkCheckbox from './mk-checkbox.vue';
import MkSpinner from './mk-spinner.vue';

const part = usePart();
const theme = useTheme();

export interface MkTableColumn {
  /** Unique identifier for this column. */
  id: string;
  /** Visible heading rendered in the column header cell. */
  header: string;
  /** Extracts the sortable and default display value from a row. */
  accessor?: (row: any) => string | number | boolean | null | undefined;
  /** Text of a cell. For other content, use the `cell` slot. */
  cell?: (row: any, index: number) => string;
  /** Horizontal alignment for the column header and body cells. */
  align?: 'start' | 'center' | 'end';
  /** Sorts by this column on a tap on its header. */
  sortable?: boolean;
}

export interface MkTableProps {
  /** Column definitions describing headers, values, and sorting. */
  columns: readonly MkTableColumn[];
  /** Data rows to display in the table body. */
  rows: readonly any[];
  /** Returns a stable unique key for each row. */
  rowKey: (row: any, index: number) => string;
  /** Title above the table, also its accessible name. */
  caption?: string;
  /** Controlled sorting state. Use with `v-model:sort`. */
  sort?: SortState;
  /** Initial sorting state when uncontrolled. */
  defaultSort?: SortState;
  /** Keys of the selected rows. Use with `v-model:selected-keys`. Enables the checkbox column when set. */
  selectedKeys?: string[];
  /** Initial selected row keys when uncontrolled; enables the checkbox column when set. */
  defaultSelectedKeys?: string[];
  /** Shows a loading indicator in place of data rows while keeping headers visible. */
  loading?: boolean;
  /** Text shown when there are no rows to display. */
  empty?: string;
}

/**
 * @slot cell - Content of every cell, in place of its text. Use `column.id` to tell the columns apart.
 * @slot empty - Content shown when there are no rows, in place of `empty`.
 */
const props = withDefaults(defineProps<MkTableProps>(), {
  caption: undefined,
  sort: undefined,
  defaultSort: () => ({ columnId: null, direction: null }),
  selectedKeys: undefined,
  defaultSelectedKeys: undefined,
  loading: false,
  empty: undefined,
});
const emit = defineEmits<{
  /** A sortable header was tapped. It sorts ascending, then descending, then not at all. */
  (e: 'update:sort', sort: SortState): void;
  /** Rows were selected or deselected. Passes the keys of all selected rows. */
  (e: 'update:selectedKeys', keys: string[]): void;
}>();

const ownSort = ref<SortState>(props.defaultSort);
const ownSelected = ref<string[]>(props.defaultSelectedKeys ?? []);
const sorting = computed(() => props.sort ?? ownSort.value);
const selected = computed(() => props.selectedKeys ?? ownSelected.value);
const selectable = computed(() => props.selectedKeys !== undefined || props.defaultSelectedKeys !== undefined);

const arranged = computed(() => arrangeTableRows<any>(props.rows, props.columns, props.rowKey, sorting.value));
const keys = computed(() => arranged.value.map(({ key }) => key));
const selection = computed(() => computeTableSelection(keys.value, selected.value));
const hasRows = computed(() => !props.loading && arranged.value.length > 0);

const headers = computed(() =>
  props.columns.map(({ id, header, align, sortable }) => ({
    id,
    header,
    align: align ?? 'start',
    sortable: Boolean(sortable),
    direction: sortable && sorting.value.columnId === id ? sorting.value.direction : null,
  }))
);
const body = computed(() =>
  arranged.value.map(({ row, key, index }) => ({
    row,
    key,
    index,
    selected: selection.value.selectedSet.has(key),
    name: formatMessage(theme.value.messages.selectRow, { row: formatNumber(index + 1, theme.value.locale) }),
    cells: props.columns.map((column) => {
      const value = column.accessor?.(row);
      return { column, value, text: column.cell ? column.cell(row, index) : formatTableValue(value, theme.value.locale) };
    }),
  }))
);

function onSort(columnId: string) {
  const next = nextSortState(sorting.value, columnId);
  if (props.sort === undefined) ownSort.value = next;
  emit('update:sort', next);
}

function select(next: string[]) {
  if (props.selectedKeys === undefined) ownSelected.value = next;
  emit('update:selectedKeys', next);
}
const onToggleAll = (checked: boolean | 'indeterminate') =>
  select(toggleAllTableRows(keys.value, selected.value, checked === true));
const onToggleRow = (key: string, checked: boolean | 'indeterminate') =>
  select(toggleTableRow(selected.value, key, checked === true));
</script>
