import { computed, defineComponent, h, ref, type PropType } from 'vue';
import {
  nextSortState,
  sortAndPaginateRows,
  type SortState,
  type SortableColumnDef,
} from '@monok-ui/core';

export interface VueSortableColumn extends SortableColumnDef<Record<string, unknown>> {
  header: string;
}

export const MkSortableDataTable = defineComponent({
  name: 'MkSortableDataTable',
  props: {
    rows: { type: Array as PropType<Array<Record<string, unknown> & { id: string }>>, required: true },
    columns: { type: Array as PropType<VueSortableColumn[]>, required: true },
    pageSize: { type: Number, default: undefined },
    ariaLabel: { type: String, default: 'Data table' },
  },
  setup(props) {
    const sort = ref<SortState>({ columnId: null, direction: null });
    const page = ref(1);

    const pipeline = computed(() =>
      sortAndPaginateRows(props.rows, props.columns, sort.value, {
        page: page.value,
        pageSize: props.pageSize,
      })
    );

    return () =>
      h('div', { 'data-scope': 'sortable-table', 'data-part': 'root' }, [
        h('table', { 'data-scope': 'data-table', 'data-part': 'root', 'aria-label': props.ariaLabel }, [
          h('thead', [
            h(
              'tr',
              props.columns.map((col) => {
                const isSorted = sort.value.columnId === col.id && sort.value.direction !== null;
                const ariaSort = isSorted
                  ? sort.value.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';
                return h('th', { key: col.id, 'data-scope': 'data-table', 'data-part': 'th', 'aria-sort': ariaSort }, [
                  h(
                    'button',
                    {
                      type: 'button',
                      style: {
                        border: 0,
                        background: 'transparent',
                        color: 'inherit',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'start',
                      },
                      onClick: () => {
                        sort.value = nextSortState(sort.value, col.id);
                        page.value = 1;
                      },
                    },
                    `${col.header}${isSorted ? (sort.value.direction === 'asc' ? ' ↑' : ' ↓') : ''}`
                  ),
                ]);
              })
            ),
          ]),
          h(
            'tbody',
            pipeline.value.rows.map((row) =>
              h(
                'tr',
                { key: row.id },
                props.columns.map((col) =>
                  h(
                    'td',
                    { key: col.id, 'data-scope': 'data-table', 'data-part': 'td' },
                    String(col.accessor(row) ?? '—')
                  )
                )
              )
            )
          ),
        ]),
      ]);
  },
});
