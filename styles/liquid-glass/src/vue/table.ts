import { computed, defineComponent, getCurrentInstance, h, mergeProps, ref, useId, type PropType, type VNodeChild } from 'vue';
import type { SortState } from '@monok-ui/core';
import { connectTable, toggleAllTableRows, toggleTableRow, type TableAlign } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Spinner } from './display.js';
import { useTranslator } from './theme.js';
import { isShown, slotOr, sortAscIcon, sortDescIcon, sortIcon } from './render.js';
import { Checkbox } from './toggles.js';

export type { SortState, TableAlign };

export interface VueTableColumn<T = any> {
  /** Unique identifier for this column. */
  id: string;
  /** Visible heading rendered in the column header cell. */
  header: string;
  /** Extracts the sortable and default display value from a row. */
  accessor?: (row: T) => string | number | boolean | null | undefined;
  /** Custom cell renderer for formatted or interactive content. */
  cell?: (row: T, index: number) => VNodeChild;
  /** Horizontal alignment for the column header and body cells. */
  align?: TableAlign;
  /** Enables click-to-sort cycling and `aria-sort` on this column header. */
  sortable?: boolean;
}

const EMPTY_SORT: SortState = { columnId: null, direction: null };

/**
 * @event update:sort - A sortable column header was pressed.
 * @event update:selectedKeys - The selected rows changed. Listening to it shows the checkbox column.
 * @slot caption - Title of the table, in place of the `caption` prop. Also names the scroll container.
 * @slot empty - Shown when there are no rows, in place of the `empty` prop.
 * @slot {{ row: any; column: VueTableColumn; value: unknown; index: number }} cell - Content of every cell.
 */
export const Table = defineComponent({
  name: 'Table',
  inheritAttrs: false,
  props: {
    /** Id of the scroll container around the table. Generated ids inside start with it. */
    id: { type: String, default: undefined },
    /** Column definitions describing headers, values, and sorting. */
    columns: { type: Array as PropType<VueTableColumn<any>[]>, required: true },
    /** Data rows to display in the table body. */
    rows: { type: Array as PropType<any[]>, required: true },
    /** Returns a stable unique key for each row. */
    rowKey: { type: Function as PropType<(row: any, index: number) => string>, required: true },
    /** Accessible title rendered as the table caption and scroll container name. */
    caption: { type: String, default: undefined },
    /** Controlled sorting state. */
    sort: { type: Object as PropType<SortState>, default: undefined },
    /** Initial sorting state when uncontrolled. */
    defaultSort: { type: Object as PropType<SortState>, default: () => EMPTY_SORT },
    /** Controlled list of selected row keys; enables the checkbox column when set. */
    selectedKeys: { type: Array as PropType<string[]>, default: undefined },
    /** Initial selected row keys when uncontrolled; enables the checkbox column when set. */
    defaultSelectedKeys: { type: Array as PropType<string[]>, default: undefined },
    /** Shows a loading indicator in place of data rows while keeping headers visible. */
    loading: { type: Boolean, default: false },
    /** Content shown when there are no rows to display. */
    empty: { type: String, default: undefined },
  },
  emits: ['update:sort', 'update:selectedKeys'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const tableId = computed(() => props.id ?? generatedId);
    const translator = useTranslator();
    const instance = getCurrentInstance();
    const innerSort = ref<SortState>(props.defaultSort);
    const innerSelected = ref<string[]>(props.defaultSelectedKeys ?? []);

    return () => {
      const { locale, messages, t } = translator();
      const caption = slotOr(slots.caption, props.caption);
      const hasCaption = isShown(caption);
      const empty = slotOr(slots.empty, props.empty);
      const currentSort = props.sort !== undefined ? props.sort : innerSort.value;
      const selectable =
        props.selectedKeys !== undefined ||
        props.defaultSelectedKeys !== undefined ||
        // Listeners of declared events are not in `attrs`.
        instance?.vnode.props?.['onUpdate:selectedKeys'] !== undefined;
      const currentSelected =
        props.selectedKeys !== undefined ? props.selectedKeys : innerSelected.value;

      const handleSortChange = (next: SortState) => {
        if (props.sort === undefined) innerSort.value = next;
        emit('update:sort', next);
      };

      const handleSelectionChange = (next: string[]) => {
        if (props.selectedKeys === undefined) innerSelected.value = next;
        emit('update:selectedKeys', next);
      };

      const parts = connectTable(tableId.value, {
        columns: props.columns,
        rows: props.rows,
        rowKey: props.rowKey,
        sort: currentSort,
        onSortChange: handleSortChange,
        selectable,
        selectedKeys: currentSelected,
        hasCaption,
        scrollRegionLabel: messages.tableScrollRegion,
        selectAllLabel: messages.selectAll,
        selectRowLabel: (row) => t('selectRow', { row }),
        loading: props.loading,
        locale,
      });
      const visibleKeys = parts.sortedRows.map((entry) => entry.key);

      return h(
        'div',
        mergeProps(toPartProps(parts.container, __mkTheme.value, true), attrs, props.id ? { id: props.id } : {}),
        [
          h('table', toPartProps(parts.table, __mkTheme.value), [
            hasCaption ? h('caption', toPartProps(parts.caption), [caption]) : null,
            h('thead', toPartProps(parts.thead), [
              h('tr', toPartProps(parts.headerRow), [
                selectable
                  ? h('th', toPartProps(parts.selectionHeaderCell), [
                      h(Checkbox, {
                        'aria-label': messages.selectAll,
                        modelValue: parts.selectAllDisabled ? false : parts.selection.headerChecked,
                        disabled: parts.selectAllDisabled,
                        'onUpdate:modelValue': (next: boolean | 'indeterminate') =>
                          handleSelectionChange(
                            toggleAllTableRows(visibleKeys, currentSelected, next === true)
                          ),
                      }),
                    ])
                  : null,
                ...props.columns.map((column) => {
                  const direction = parts.getSortDirection(column);
                  return h('th', { key: column.id, ...toPartProps(parts.getHeaderCell(column)) }, [
                    column.sortable
                      ? h('button', toPartProps(parts.getSortButton(column)), [
                          h('span', column.header),
                          h('span', toPartProps(parts.getSortIndicator(column)), [
                            direction === 'asc'
                              ? sortAscIcon()
                              : direction === 'desc'
                                ? sortDescIcon()
                                : sortIcon(),
                          ]),
                        ])
                      : column.header,
                  ]);
                }),
              ]),
            ]),
            h(
              'tbody',
              toPartProps(parts.tbody),
              props.loading
                ? [
                    h('tr', { 'data-scope': 'table', 'data-part': 'row', class: 'mk-glass-table-row' }, [
                      h('td', toPartProps(parts.statusCell), [
                        h('div', toPartProps(parts.loading), [
                          h(Spinner, { size: 'sm', label: messages.loading }),
                          h('span', { 'aria-hidden': 'true' }, messages.loading),
                        ]),
                      ]),
                    ]),
                  ]
                : parts.sortedRows.length === 0
                  ? [
                      h('tr', { 'data-scope': 'table', 'data-part': 'row', class: 'mk-glass-table-row' }, [
                        h('td', toPartProps(parts.statusCell), [
                          h('div', toPartProps(parts.empty), [isShown(empty) ? empty : messages.empty]),
                        ]),
                      ]),
                    ]
                  : parts.sortedRows.map(({ row, key, index }) => {
                      const selected = parts.selection.selectedSet.has(key);
                      return h('tr', { key, ...toPartProps(parts.getRow(key, selected)) }, [
                        selectable
                          ? h('td', toPartProps(parts.selectionCell), [
                              h(Checkbox, {
                                'aria-label': parts.getRowSelectLabel(index),
                                modelValue: selected,
                                'onUpdate:modelValue': (next: boolean | 'indeterminate') =>
                                  handleSelectionChange(
                                    toggleTableRow(currentSelected, key, next === true)
                                  ),
                              }),
                            ])
                          : null,
                        ...props.columns.map((column) => {
                          const value = column.accessor?.(row);
                          return h('td', { key: column.id, ...toPartProps(parts.getCell(column)) }, [
                            slots.cell
                              ? slots.cell({ row, column, value, index })
                              : column.cell
                                ? column.cell(row, index)
                                : parts.formatValue(value),
                          ]);
                        }),
                      ]);
                    })
            ),
          ]),
        ]
      );
    };
  },
});
