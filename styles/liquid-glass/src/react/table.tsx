'use client';

import * as React from 'react';
import type { SortState } from '@monok-ui/core';
import { connectTable, toggleAllTableRows, toggleTableRow, type TableAlign } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Checkbox } from './checkbox.js';
import { SortAscIcon, SortDescIcon, SortIcon } from './icons.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';
import { Spinner } from './spinner.js';

export type { SortState, TableAlign };

export interface TableColumn<T> {
  /** Unique identifier for this column. */
  id: string;
  /** Visible heading rendered in the column header cell. */
  header: React.ReactNode;
  /** Extracts the sortable and default display value from a row. */
  accessor?: (row: T) => string | number | boolean | null | undefined;
  /** Custom cell renderer for formatted or interactive content. */
  cell?: (row: T, index: number) => React.ReactNode;
  /** Horizontal alignment for the column header and body cells. */
  align?: TableAlign;
  /** Enables click-to-sort cycling and `aria-sort` on this column header. */
  sortable?: boolean;
}

export interface TableProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Column definitions describing headers, values, and sorting. */
  columns: TableColumn<T>[];
  /** Data rows to display in the table body. */
  rows: T[];
  /** Returns a stable unique key for each row. */
  rowKey: (row: T, index: number) => string;
  /** Accessible title rendered as the table caption and scroll container name. */
  caption?: React.ReactNode;
  /** Controlled sorting state. */
  sort?: SortState;
  /** Initial sorting state when uncontrolled. */
  defaultSort?: SortState;
  /** Called when the user toggles sorting on a sortable column. */
  onSortChange?: (sort: SortState) => void;
  /** Controlled list of selected row keys; enables the checkbox column when set. */
  selectedKeys?: string[];
  /** Initial selected row keys when uncontrolled; enables the checkbox column when set. */
  defaultSelectedKeys?: string[];
  /** Called with updated selected row keys; enables the checkbox column when set. */
  onSelectionChange?: (keys: string[]) => void;
  /** Shows a loading indicator in place of data rows while keeping headers visible. */
  loading?: boolean;
  /** Content shown when there are no rows to display. */
  empty?: React.ReactNode;
}

const EMPTY_SORT: SortState = { columnId: null, direction: null };

function TableInner<T>(
  {
    id,
    columns,
    rows,
    rowKey,
    caption,
    sort,
    defaultSort = EMPTY_SORT,
    onSortChange,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    loading = false,
    empty,
    className,
    style,
    ...rest
  }: TableProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const generatedId = React.useId();
  const tableId = id ?? generatedId;
  const { locale, messages, t } = useTheme();
  const [innerSort, setInnerSort] = React.useState<SortState>(defaultSort);
  const [innerSelected, setInnerSelected] = React.useState<string[]>(defaultSelectedKeys ?? []);

  const currentSort = sort !== undefined ? sort : innerSort;
  const selectable =
    selectedKeys !== undefined ||
    defaultSelectedKeys !== undefined ||
    onSelectionChange !== undefined;
  const currentSelected = selectedKeys !== undefined ? selectedKeys : innerSelected;
  const hasCaption = isShown(caption);

  const handleSortChange = (next: SortState) => {
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };

  const handleSelectionChange = (next: string[]) => {
    if (selectedKeys === undefined) setInnerSelected(next);
    onSelectionChange?.(next);
  };

  const parts = connectTable(tableId, {
    columns,
    rows,
    rowKey,
    sort: currentSort,
    onSortChange: handleSortChange,
    selectable,
    selectedKeys: currentSelected,
    hasCaption,
    scrollRegionLabel: messages.tableScrollRegion,
    selectAllLabel: messages.selectAll,
    selectRowLabel: (row) => t('selectRow', { row }),
    loading,
    locale,
  });

  const __mkTheme = useTheme();
  const visibleKeys = parts.sortedRows.map((entry) => entry.key);

  return (
    <div
      {...mergePartProps(toPartProps(parts.container, __mkTheme, true), { ...rest, className })}
      id={id}
      
      style={style}
      ref={ref}
    >
      <table {...toPartProps(parts.table, __mkTheme)}>
        {hasCaption ? <caption {...toPartProps(parts.caption)}>{caption}</caption> : null}
        <thead {...toPartProps(parts.thead)}>
          <tr {...toPartProps(parts.headerRow)}>
            {selectable ? (
              <th {...toPartProps(parts.selectionHeaderCell)}>
                <Checkbox
                  aria-label={messages.selectAll}
                  checked={parts.selectAllDisabled ? false : parts.selection.headerChecked}
                  disabled={parts.selectAllDisabled}
                  onCheckedChange={(next) =>
                    handleSelectionChange(
                      toggleAllTableRows(visibleKeys, currentSelected, next === true)
                    )
                  }
                />
              </th>
            ) : null}
            {columns.map((column) => {
              const direction = parts.getSortDirection(column);
              return (
                <th key={column.id} {...toPartProps(parts.getHeaderCell(column))}>
                  {column.sortable ? (
                    <button {...toPartProps(parts.getSortButton(column))}>
                      <span>{column.header}</span>
                      <span {...toPartProps(parts.getSortIndicator(column))}>
                        {direction === 'asc' ? (
                          <SortAscIcon />
                        ) : direction === 'desc' ? (
                          <SortDescIcon />
                        ) : (
                          <SortIcon />
                        )}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody {...toPartProps(parts.tbody)}>
          {loading ? (
            <tr data-scope="table" data-part="row" className="mk-glass-table-row">
              <td {...toPartProps(parts.statusCell)}>
                <div {...toPartProps(parts.loading)}>
                  <Spinner size="sm" label={messages.loading} />
                  <span aria-hidden="true">{messages.loading}</span>
                </div>
              </td>
            </tr>
          ) : parts.sortedRows.length === 0 ? (
            <tr data-scope="table" data-part="row" className="mk-glass-table-row">
              <td {...toPartProps(parts.statusCell)}>
                <div {...toPartProps(parts.empty)}>{isShown(empty) ? empty : messages.empty}</div>
              </td>
            </tr>
          ) : (
            parts.sortedRows.map(({ row, key, index }) => {
              const selected = parts.selection.selectedSet.has(key);
              return (
                <tr key={key} {...toPartProps(parts.getRow(key, selected))}>
                  {selectable ? (
                    <td {...toPartProps(parts.selectionCell)}>
                      <Checkbox
                        aria-label={parts.getRowSelectLabel(index)}
                        checked={selected}
                        onCheckedChange={(next) =>
                          handleSelectionChange(
                            toggleTableRow(currentSelected, key, next === true)
                          )
                        }
                      />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td key={column.id} {...toPartProps(parts.getCell(column))}>
                      {column.cell
                        ? column.cell(row, index)
                        : parts.formatValue(column.accessor?.(row))}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export const Table = React.forwardRef(TableInner) as <T>(
  props: TableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }
) => React.ReactElement | null;
