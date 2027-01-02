'use client';

import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import React, { HTMLAttributes, useRef, useState } from 'react';
import { InboxIcon, LoaderCircleIcon } from 'lucide-react';
import { Pagination, type PaginationProps } from './pagination.js';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';

export interface TableColumn<T = Record<string, unknown>> {
    /** Content of the header cell. */
    title: React.ReactNode;
    /** Field of the record that the column shows. */
    dataIndex?: keyof T;
    /** Draws the cell from its value, the record and the index of the row. */
    render?: (value: unknown, record: T, index: number) => React.ReactNode;
    /** Width of the column. A number is in pixels. */
    width?: string | number;
    /** Alignment of the text in the column. */
    align?: 'left' | 'center' | 'right';
    /** Keeps the column in view at the start (`left`) or the end (`right`) while the table scrolls sideways. */
    fixed?: 'left' | 'right';
    /** Custom inline styles for the cells of the column. */
    style?: React.CSSProperties;
}

export interface TableProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** The columns, in order. */
    columns?: TableColumn[];
    /** The records, one for each row. */
    dataSource?: Record<string, unknown>[];
    /** Field that identifies a record, or a function that returns its key. */
    rowKey?: string | ((record: Record<string, unknown>) => string);
    /** Whether every second row has a tint. */
    striped?: boolean;
    /** Whether to show the header row. */
    showHeader?: boolean;
    /** Class name for the rows, or a function that returns one for a record. */
    rowClassName?: string | ((record: Record<string, unknown>, index: number) => string);
    /** Returns attributes for a row, such as `onClick`. */
    onRow?: (record: Record<string, unknown>, index: number) => HTMLAttributes<HTMLTableRowElement>;
    /** Whether to cover the table with a spinner. */
    loading?: boolean;
    /** Content shown when there are no records. */
    emptyText?: React.ReactNode;
    /** Size from which the table scrolls: `x` sets its width, `y` its greatest height. */
    scroll?: {
        x?: number | string;
        y?: number | string;
    };
    /** Pagination config; pass an object to enable client-side pagination, false or omitted for no pagination (total is computed internally by Table from the data length, so no need to pass it). */
    pagination?: false | Omit<PaginationProps, 'total'>;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

export const Table: React.FC<TableProps> = ({
    messages,
    columns = [],
    dataSource = [],
    rowKey = 'key',
    striped = true,
    showHeader = true,
    rowClassName,
    onRow,
    loading = false,
    emptyText,
    scroll,
    pagination,
    className,
    style,
}) => {
    const t = useMessages(messages);
    // Pagination state: pagination.current / pagination.pageSize take priority when controlled, otherwise internal state is used (initial value from default*)
    const paginated = pagination !== false && pagination !== undefined;
    const [innerPage, setInnerPage] = useState(() => (paginated ? (pagination.defaultCurrent ?? 1) : 1));
    const [innerPageSize, setInnerPageSize] = useState(() => (paginated ? (pagination.defaultPageSize ?? 10) : 10));
    const pageSize = paginated ? (pagination.pageSize ?? innerPageSize) : dataSource.length;
    const pageCount = Math.max(1, Math.ceil(dataSource.length / Math.max(1, pageSize)));
    const currentPage = paginated ? Math.min(pagination.current ?? innerPage, pageCount) : 1;
    const pageData = paginated ? dataSource.slice((currentPage - 1) * pageSize, currentPage * pageSize) : dataSource;
    const getRowKey = (record: Record<string, unknown>, index: number): string => {
        if (typeof rowKey === 'function') {
            return rowKey(record);
        }
        return (record[rowKey] as string) || String(index);
    };

    const getRowClassName = (record: Record<string, unknown>, index: number): string => {
        const classNames: string[] = ['mk-island-table-row'];
        if (striped && index % 2 === 1) {
            classNames.push('mk-island-table-striped');
        }
        if (rowClassName) {
            if (typeof rowClassName === 'function') {
                classNames.push(rowClassName(record, index));
            } else {
                classNames.push(rowClassName);
            }
        }
        return classNames.join(' ');
    };

    const renderCell = (column: TableColumn, record: Record<string, unknown>, index: number) => {
        const value = column.dataIndex ? record[column.dataIndex as string] : undefined;
        if (column.render) {
            return column.render(value, record, index);
        }
        return value as React.ReactNode;
    };

    const tableCls = ['mk-island mk-island-table', loading && 'mk-island-table-loading', className].filter(Boolean).join(' ');

    const tableRef = useRef<HTMLTableElement>(null);
    const [offsets, setOffsets] = useState<number[]>([]);
    const firstRowKey = !showHeader && pageData.length ? getRowKey(pageData[0]!, 0) : undefined;
    const hasFixed = columns.some((column) => column.fixed);

    useIsomorphicLayoutEffect(() => {
        if (!hasFixed || (!showHeader && firstRowKey === undefined)) return;
        const row = tableRef.current?.rows[0];
        if (!row) return;

        // Auto table layout redistributes column widths based on content and remaining space, so column.width cannot simply be summed.
        const left: number[] = [];
        const right: number[] = [];
        columns.forEach(({ fixed }, index) => {
            if (fixed === 'left') left.push(index);
            if (fixed === 'right') right.push(index);
        });
        right.reverse();
        if (left.length <= 1 && right.length <= 1) {
            setOffsets([]);
            return;
        }
        const measure = () => {
            const next: number[] = [];
            for (const indices of [left, right]) {
                let offset = 0;
                for (const index of indices) {
                    next[index] = offset;
                    offset += row.cells[index]!.offsetWidth;
                }
            }
            setOffsets((current) => (next.every((offset, i) => current[i] === offset) ? current : next));
        };
        measure();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', measure);
            return () => window.removeEventListener('resize', measure);
        }
        const observer = new ResizeObserver(measure);
        for (const index of [...left, ...right]) observer.observe(row.cells[index]!);
        return () => observer.disconnect();
    }, [columns, hasFixed, showHeader, firstRowKey]);

    const cellStyles = columns.map((column, index): React.CSSProperties => ({
        textAlign: column.align ?? 'start',
        ...column.style,
        ...(column.fixed && {
            position: 'sticky',
            [column.fixed === 'left' ? 'insetInlineStart' : 'insetInlineEnd']: offsets[index] ?? 0,
        }),
    }));

    const table = (
        <table ref={tableRef} className={tableCls} style={{ minWidth: scroll?.x }}>
            {showHeader && (
                <thead className="mk-island-table-thead">
                    <tr className="mk-island-table-header-row">
                        {columns.map((column, index) => (
                            <th
                                key={index}
                                className={column.fixed ? `mk-island-table-header-cell mk-island-table-fixed` : 'mk-island-table-header-cell'}
                                style={{ width: column.width, ...cellStyles[index] }}
                            >
                                {column.title}
                            </th>
                        ))}
                    </tr>
                </thead>
            )}
            <tbody className="mk-island-table-tbody">
                {dataSource.length === 0 ? (
                    <tr>
                        <td colSpan={columns.length} className="mk-island-table-empty-cell">
                            <div className="mk-island-table-empty-content">
                                <InboxIcon className="mk-island-table-empty-icon" size={48} strokeWidth={1.5} aria-hidden />
                                <div>{emptyText ?? t.noData}</div>
                            </div>
                        </td>
                    </tr>
                ) : (
                    pageData.map((record, index) => (
                        <tr
                            key={getRowKey(record, index)}
                            className={getRowClassName(record, index)}
                            {...onRow?.(record, index)}
                        >
                            {columns.map((column, colIndex) => (
                                <td
                                    key={colIndex}
                                    className={column.fixed ? `mk-island-table-cell mk-island-table-fixed` : 'mk-island-table-cell'}
                                    style={
                                        showHeader
                                            ? cellStyles[colIndex]
                                            : { width: column.width, ...cellStyles[colIndex] }
                                    }
                                >
                                    {renderCell(column, record, index)}
                                </td>
                            ))}
                        </tr>
                    ))
                )}
            </tbody>
        </table>
    );

    return (
        <div className="mk-island-table-wrapper" style={style}>
            {scroll || hasFixed ? (
                <div className="mk-island-table-scrollable" style={{ maxHeight: scroll?.y }}>
                    {table}
                </div>
            ) : (
                table
            )}
            {paginated && (
                <div className="mk-island-table-pagination-wrapper">
                    <Pagination
                        messages={messages}
                        {...pagination}
                        total={dataSource.length}
                        current={currentPage}
                        pageSize={pageSize}
                        onChange={(page, size) => {
                            if (pagination.current === undefined) setInnerPage(page);
                            if (pagination.pageSize === undefined) setInnerPageSize(size);
                            pagination.onChange?.(page, size);
                        }}
                    />
                </div>
            )}
            {loading && (
                <div className="mk-island-table-loading-overlay">
                    <div className="mk-island-table-loading-spinner">
                        <LoaderCircleIcon size={40} strokeWidth={2} aria-hidden />
                    </div>
                </div>
            )}
        </div>
    );
};

Table.displayName = 'Table';
