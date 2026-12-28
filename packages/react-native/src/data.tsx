import React, { useMemo, useState, type ReactNode } from 'react';
import {
  computeBreadcrumbItems,
  createAccordionMachine,
  createPaginationMachine,
  formatMessage,
  nextSortState,
  sortAndPaginateRows,
  type AccordionItemSpec,
  type SortState,
} from '@monok-ui/core';
import { Spinner } from './display.js';
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, SortIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { Checkbox } from './primitives.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface NativePaginationProps {
  /** Controlled active page number (1-indexed). */
  page?: number;
  /** Initial active page when uncontrolled. */
  defaultPage?: number;
  /** Called with the next page number when the user navigates. */
  onPageChange?: (page: number) => void;
  /** Total number of items across all pages. */
  totalItems: number;
  /** Number of items shown per page. */
  pageSize?: number;
  /** Number of neighboring pages shown on each side of the current page. */
  siblingCount?: number;
  /** Accessible name for the pagination navigation. */
  'aria-label'?: string;
}

/** Page number navigation with previous/next controls backed by `createPaginationMachine`. */
export function Pagination({
  page,
  defaultPage,
  onPageChange,
  totalItems,
  pageSize = 10,
  siblingCount = 1,
  'aria-label': ariaLabel,
}: NativePaginationProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const [snapshot, send] = useRnMachine(createPaginationMachine, {
    page,
    defaultPage,
    totalItems,
    pageSize,
    siblingCount,
    onPageChange,
  });

  return (
    <View
      role="navigation"
      aria-label={ariaLabel ?? messages.paginationLabel}
      data-scope="pagination"
      data-part="root"
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}
    >
      <Pressable
        role="button"
        accessibilityRole="button"
        aria-label={messages.previousPage}
        aria-disabled={!snapshot.canPrev || undefined}
        accessibilityState={{ disabled: !snapshot.canPrev }}
        disabled={!snapshot.canPrev}
        hitSlop={6}
        onPress={() => {
          haptics?.selection?.();
          send({ type: 'PREV' });
        }}
        style={{
          minWidth: 32,
          height: 36,
          borderRadius: look.radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: snapshot.canPrev ? 1 : 0.35,
        }}
      >
        <ChevronLeftIcon color={look.colors.actionText} size={13} />
      </Pressable>
      {snapshot.tokens.map((token, idx) =>
        token === 'ellipsis' ? (
          <Text key={`ellipsis-${idx}`} style={{ ...look.type.callout, minWidth: 16, textAlign: 'center' }}>
            …
          </Text>
        ) : (
          <Pressable
            key={token}
            role="button"
            accessibilityRole="button"
            aria-label={formatMessage(messages.pageLabel, { page: token })}
            aria-current={token === snapshot.page ? 'page' : undefined}
            hitSlop={6}
            onPress={() => {
              haptics?.selection?.();
              send({ type: 'SET_PAGE', page: token });
            }}
            style={{
              minWidth: 32,
              height: 34,
              paddingHorizontal: 6,
              borderRadius: look.radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: token === snapshot.page ? look.colors.action : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: token === snapshot.page ? '600' : '500',
                fontVariant: ['tabular-nums'],
                color: token === snapshot.page ? look.colors.onAction : look.colors.text,
              }}
            >
              {token}
            </Text>
          </Pressable>
        )
      )}
      <Pressable
        role="button"
        accessibilityRole="button"
        aria-label={messages.nextPage}
        aria-disabled={!snapshot.canNext || undefined}
        accessibilityState={{ disabled: !snapshot.canNext }}
        disabled={!snapshot.canNext}
        hitSlop={6}
        onPress={() => {
          haptics?.selection?.();
          send({ type: 'NEXT' });
        }}
        style={{
          minWidth: 32,
          height: 36,
          borderRadius: look.radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: snapshot.canNext ? 1 : 0.35,
        }}
      >
        <ChevronRightIcon color={look.colors.actionText} size={13} />
      </Pressable>
    </View>
  );
}

export interface NativeStepperStep {
  /** Unique identifier for this step. */
  id: string;
  /** Short title shown beside the step marker. */
  label: ReactNode;
  /** Optional supporting line explaining the step. */
  description?: ReactNode;
}

export interface NativeStepperProps {
  /** Ordered list of task steps to display. */
  steps: NativeStepperStep[];
  /** Zero-based index of the active step. */
  current: number;
  /** Makes completed steps clickable buttons when provided. */
  onStepClick?: (index: number, step: NativeStepperStep) => void;
  /** Layout direction for the step sequence. */
  orientation?: 'horizontal' | 'vertical';
  /** Accessible name for the stepper. */
  'aria-label'?: string;
}

/** Progress indicator showing completed, active, and upcoming steps. */
export function Stepper({
  steps,
  current,
  onStepClick,
  orientation = 'horizontal',
  'aria-label': ariaLabel,
}: NativeStepperProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const vertical = orientation === 'vertical';

  return (
    <View
      role="list"
      aria-label={ariaLabel ?? messages.stepperLabel}
      data-scope="stepper"
      data-orientation={orientation}
      style={{
        flexDirection: vertical ? 'column' : 'row',
        alignItems: vertical ? 'stretch' : 'flex-start',
        gap: vertical ? 0 : 8,
      }}
    >
      {steps.map((step, index) => {
        const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming';
        const interactive = Boolean(onStepClick && state === 'complete');
        const showConnector = index < steps.length - 1;
        const indicator = (
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: look.radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: state === 'upcoming' ? look.colors.wellStrong : look.colors.action,
            }}
          >
            {state === 'complete' ? (
              <CheckIcon color={look.colors.onAction} size={13} />
            ) : (
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  fontVariant: ['tabular-nums'],
                  color: state === 'current' ? look.colors.onAction : look.colors.text,
                }}
              >
                {index + 1}
              </Text>
            )}
          </View>
        );
        const body = (
          <View
            style={{
              flexDirection: vertical ? 'row' : 'column',
              alignItems: vertical ? 'flex-start' : 'center',
              gap: vertical ? 10 : 6,
            }}
          >
            {indicator}
            <View style={{ flexShrink: 1, paddingTop: vertical ? 3 : 0, gap: 2, alignItems: vertical ? 'flex-start' : 'center' }}>
              {typeof step.label === 'string' ? (
                <Text
                  numberOfLines={vertical ? undefined : 1}
                  style={{
                    ...look.type.footnote,
                    fontWeight: '600',
                    textAlign: vertical ? 'left' : 'center',
                    color: state === 'upcoming' ? look.colors.secondary : look.colors.text,
                  }}
                >
                  {step.label}
                </Text>
              ) : (
                step.label
              )}
              {step.description ? (
                typeof step.description === 'string' ? (
                  <Text style={{ ...look.type.caption, textAlign: vertical ? 'left' : 'center' }}>
                    {step.description}
                  </Text>
                ) : (
                  step.description
                )
              ) : null}
            </View>
          </View>
        );

        return (
          <View
            key={step.id}
            role="listitem"
            data-part="item"
            data-state={state}
            style={{
              flex: vertical ? undefined : 1,
              flexDirection: vertical ? 'column' : 'row',
              alignItems: vertical ? 'stretch' : 'flex-start',
              minWidth: 0,
              gap: 0,
            }}
          >
            {interactive ? (
              <Pressable
                role="button"
                accessibilityRole="button"
                aria-label={typeof step.label === 'string' ? `${step.label}, ${messages.stepComplete}` : undefined}
                hitSlop={6}
                onPress={() => {
                  haptics?.selection?.();
                  onStepClick?.(index, step);
                }}
                style={{
                  flex: vertical ? undefined : 1,
                  paddingVertical: 4,
                  minHeight: 44,
                  justifyContent: vertical ? 'center' : 'flex-start',
                  alignItems: vertical ? 'stretch' : 'center',
                }}
              >
                {body}
              </Pressable>
            ) : (
              <View
                aria-current={state === 'current' ? 'step' : undefined}
                style={{
                  flex: vertical ? undefined : 1,
                  paddingVertical: 4,
                  minHeight: 44,
                  justifyContent: vertical ? 'center' : 'flex-start',
                  alignItems: vertical ? 'stretch' : 'center',
                }}
              >
                {body}
              </View>
            )}
            {showConnector ? (
              <View
                style={
                  vertical
                    ? {
                        width: 2,
                        height: 20,
                        marginStart: 13,
                        borderRadius: 1,
                        backgroundColor: state === 'complete' ? look.colors.action : look.colors.track,
                      }
                    : {
                        width: 24,
                        height: 2,
                        marginTop: 17,
                        marginHorizontal: 2,
                        borderRadius: 1,
                        backgroundColor: state === 'complete' ? look.colors.action : look.colors.track,
                      }
                }
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export type NativeTableAlign = 'start' | 'center' | 'end';

export interface NativeTableColumn<T> {
  /** Unique identifier for this column. */
  id: string;
  /** Visible heading rendered in the column header cell. */
  header: ReactNode;
  /** Extracts the sortable and default display value from a row. */
  accessor?: (row: T) => string | number | boolean | null | undefined;
  /** Custom cell renderer for formatted or interactive content. */
  cell?: (row: T, index: number) => ReactNode;
  /** Horizontal alignment for the column header and body cells. */
  align?: NativeTableAlign;
  /** Enables press-to-sort cycling on this column header. */
  sortable?: boolean;
  /** Fixed column width in pixels (defaults to 128). */
  width?: number;
}

export interface NativeTableProps<T> {
  /** Column definitions describing headers, values, and sorting. */
  columns: NativeTableColumn<T>[];
  /** Data rows to display in the table body. */
  rows: T[];
  /** Returns a stable unique key for each row. */
  rowKey: (row: T, index: number) => string;
  /** Accessible title rendered above the table. */
  caption?: ReactNode;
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
  /** Shows a loading indicator in place of data rows. */
  loading?: boolean;
  /** Content shown when there are no rows to display. */
  empty?: ReactNode;
}

const EMPTY_SORT: SortState = { columnId: null, direction: null };

function toggleRow(keys: string[], key: string, checked: boolean): string[] {
  if (checked) return keys.includes(key) ? keys : [...keys, key];
  return keys.filter((k) => k !== key);
}

function toggleAll(visibleKeys: string[], current: string[], checked: boolean): string[] {
  if (checked) {
    const set = new Set(current);
    for (const k of visibleKeys) set.add(k);
    return Array.from(set);
  }
  const remove = new Set(visibleKeys);
  return current.filter((k) => !remove.has(k));
}

/** Horizontally scrollable table supporting sorting and checkbox row selection. */
export function Table<T>({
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
}: NativeTableProps<T>) {
  const { View, Pressable, Text, ScrollView } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const [innerSort, setInnerSort] = useState<SortState>(defaultSort);
  const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelectedKeys ?? []);
  const currentSort = sort !== undefined ? sort : innerSort;
  const selectable =
    selectedKeys !== undefined || defaultSelectedKeys !== undefined || onSelectionChange !== undefined;
  const currentSelected = selectedKeys !== undefined ? selectedKeys : innerSelected;
  const selectedSet = useMemo(() => new Set(currentSelected), [currentSelected]);

  const sorted = useMemo(() => {
    const keyed = rows.map((row, index) => ({ row, key: rowKey(row, index), index }));
    const result = sortAndPaginateRows(
      keyed,
      columns.filter((c) => c.accessor).map((c) => ({ id: c.id, accessor: (entry) => c.accessor!(entry.row) })),
      currentSort
    );
    return result.rows;
  }, [rows, columns, rowKey, currentSort]);

  const visibleKeys = useMemo(() => sorted.map((entry) => entry.key), [sorted]);
  const selectedVisibleCount = visibleKeys.filter((k) => selectedSet.has(k)).length;
  const allSelected = visibleKeys.length > 0 && selectedVisibleCount === visibleKeys.length;
  const someSelected = selectedVisibleCount > 0 && !allSelected;

  const setSort = (columnId: string) => {
    const next = nextSortState(currentSort, columnId);
    haptics?.selection?.();
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };

  const setSelection = (next: string[]) => {
    if (selectedKeys === undefined) setInnerSelected(next);
    onSelectionChange?.(next);
  };

  const alignJustify = (align?: NativeTableAlign) =>
    align === 'end' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start';
  const alignText = (align?: NativeTableAlign) =>
    align === 'end' ? 'right' : align === 'center' ? 'center' : 'left';
  const Scroller = ScrollView ?? View;

  return (
    <View
      data-scope="table"
      data-part="container"
      style={{
        borderRadius: look.radii.card,
        backgroundColor: look.colors.content,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: look.colors.hairline,
      }}
    >
      {caption ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 }}>
          {typeof caption === 'string' ? <Text style={look.type.title}>{caption}</Text> : caption}
        </View>
      ) : null}
      <Scroller
        horizontal
        showsHorizontalScrollIndicator
        aria-label={typeof caption === 'string' ? caption : messages.tableScrollRegion}
      >
        <View role="table" style={{ minWidth: '100%' }}>
          <View
            role="row"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomWidth: 1,
              borderBottomColor: look.colors.hairline,
              minHeight: 44,
            }}
          >
            {selectable ? (
              <View role="columnheader" style={{ width: 52, paddingStart: 14, justifyContent: 'center' }}>
                <Checkbox
                  aria-label={messages.selectAll}
                  checked={someSelected ? 'indeterminate' : allSelected}
                  disabled={loading || visibleKeys.length === 0}
                  onCheckedChange={(next) => setSelection(toggleAll(visibleKeys, currentSelected, next === true))}
                />
              </View>
            ) : null}
            {columns.map((column) => {
              const dir = currentSort.columnId === column.id ? currentSort.direction : null;
              const width = column.width ?? 128;
              return (
                <View
                  key={column.id}
                  role="columnheader"
                  aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : column.sortable ? 'none' : undefined}
                  style={{ width, paddingHorizontal: 12, justifyContent: 'center' }}
                >
                  {column.sortable ? (
                    <Pressable
                      role="button"
                      accessibilityRole="button"
                      onPress={() => setSort(column.id)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: alignJustify(column.align),
                        gap: 6,
                        minHeight: 40,
                      }}
                    >
                      {typeof column.header === 'string' ? (
                        <Text style={{ ...look.type.footnote, fontWeight: '600', color: dir ? look.colors.text : look.colors.secondary }}>
                          {column.header}
                        </Text>
                      ) : (
                        column.header
                      )}
                      <SortIcon color={dir ? look.colors.actionText : look.colors.secondary} size={12} direction={dir} />
                    </Pressable>
                  ) : typeof column.header === 'string' ? (
                    <Text style={{ ...look.type.footnote, fontWeight: '600', textAlign: alignText(column.align) }}>
                      {column.header}
                    </Text>
                  ) : (
                    column.header
                  )}
                </View>
              );
            })}
          </View>
          {loading ? (
            <View style={{ padding: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Spinner size="sm" label={messages.loading} />
              <Text style={look.type.callout}>{messages.loading}</Text>
            </View>
          ) : sorted.length === 0 ? (
            <View style={{ padding: 28, alignItems: 'center' }}>
              {typeof empty === 'string' ? (
                <Text style={look.type.callout}>{empty}</Text>
              ) : (
                (empty ?? <Text style={look.type.callout}>{messages.empty}</Text>)
              )}
            </View>
          ) : (
            sorted.map(({ row, key, index }, rowIdx) => {
              const selected = selectedSet.has(key);
              const isLast = rowIdx === sorted.length - 1;
              return (
                <View
                  key={key}
                  role="row"
                  data-selected={selected ? 'true' : undefined}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    minHeight: 48,
                    backgroundColor: selected ? look.colors.actionSoft : 'transparent',
                    borderBottomWidth: isLast ? 0 : 1,
                    borderBottomColor: look.colors.hairline,
                  }}
                >
                  {selectable ? (
                    <View role="cell" style={{ width: 52, paddingStart: 14, justifyContent: 'center' }}>
                      <Checkbox
                        aria-label={formatMessage(messages.selectRow, { row: index + 1 })}
                        checked={selected}
                        onCheckedChange={(next) => setSelection(toggleRow(currentSelected, key, next === true))}
                      />
                    </View>
                  ) : null}
                  {columns.map((column) => {
                    const raw = column.cell ? column.cell(row, index) : column.accessor?.(row);
                    const width = column.width ?? 128;
                    return (
                      <View key={column.id} role="cell" style={{ width, paddingHorizontal: 12, paddingVertical: 10 }}>
                        {typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean' ? (
                          <Text
                            style={{
                              ...look.type.callout,
                              color: look.colors.text,
                              fontVariant: ['tabular-nums'],
                              textAlign: alignText(column.align),
                            }}
                          >
                            {String(raw)}
                          </Text>
                        ) : (
                          (raw ?? null)
                        )}
                      </View>
                    );
                  })}
                </View>
              );
            })
          )}
        </View>
      </Scroller>
    </View>
  );
}

export interface NativeBreadcrumbItem {
  /** Text displayed for this step in the path. */
  label: string;
  /** Called when the user presses an intermediate item. */
  onPress?: () => void;
}

export interface NativeBreadcrumbProps {
  /** Path entries from root to the current page. */
  items: NativeBreadcrumbItem[];
  /** Maximum number of visible entries before collapsing middle items behind a button. */
  maxItems?: number;
  /** Accessible name for the breadcrumb navigation. */
  'aria-label'?: string;
}

/** Breadcrumb trail with collapsible ellipsis button using `computeBreadcrumbItems`. */
export function Breadcrumb({ items, maxItems, 'aria-label': ariaLabel }: NativeBreadcrumbProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages } = useMonokNative();
  const look = useLook();
  const [expanded, setExpanded] = useState(false);

  const specs = useMemo(() => items.map((item, idx) => ({ id: String(idx), label: item.label })), [items]);
  const entries = useMemo(
    () => computeBreadcrumbItems(specs, { maxItems: expanded ? undefined : maxItems }),
    [specs, maxItems, expanded]
  );

  return (
    <View
      role="navigation"
      aria-label={ariaLabel ?? messages.breadcrumbLabel}
      data-scope="breadcrumb"
      data-part="root"
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}
    >
      {entries.map((entry, listIdx) => {
        const original = entry.kind === 'item' ? items[Number(entry.id)] : undefined;
        return (
          <View key={entry.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            {listIdx > 0 ? <ChevronRightIcon color={look.colors.muted} size={11} /> : null}
            {entry.kind === 'ellipsis' ? (
              <Pressable
                role="button"
                accessibilityRole="button"
                aria-label={formatMessage(messages.showMoreItems, { count: entry.collapsedItems?.length ?? 0 })}
                hitSlop={8}
                onPress={() => setExpanded(true)}
                style={{ minHeight: 36, minWidth: 32, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ ...look.type.callout, color: look.colors.actionText }}>…</Text>
              </Pressable>
            ) : entry.isCurrent ? (
              <Text aria-current="page" style={{ ...look.type.callout, fontWeight: '600', color: look.colors.text }}>
                {entry.label}
              </Text>
            ) : original?.onPress ? (
              <Pressable
                role="button"
                accessibilityRole="button"
                hitSlop={8}
                onPress={original.onPress}
                style={{ minHeight: 36, justifyContent: 'center' }}
              >
                <Text style={{ ...look.type.callout, color: look.colors.actionText }}>{entry.label}</Text>
              </Pressable>
            ) : (
              <Text style={look.type.callout}>{entry.label}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export interface NativeAccordionOption extends AccordionItemSpec {
  /** Visible heading text shown on the toggle row. */
  title: ReactNode;
  /** Content shown inside the section when expanded. */
  content: ReactNode;
}

export interface NativeAccordionProps {
  /** Sections rendered inside the accordion. */
  items: NativeAccordionOption[];
  /** Controlled list of expanded section values. */
  value?: string[];
  /** Initially expanded section values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the updated list of expanded section values. */
  onValueChange?: (value: string[]) => void;
  /** Allows more than one section to stay open at the same time. */
  multiple?: boolean;
  /** Allows the last open section to be closed in single mode. */
  collapsible?: boolean;
}

/** Expandable list of sections styled with `useLook()`. */
export function Accordion({
  items,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  collapsible = true,
}: NativeAccordionProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const look = useLook();
  const itemSpecs = useMemo(() => items.map(({ value: v, disabled }) => ({ value: v, disabled })), [items]);
  const [snapshot, send] = useRnMachine(createAccordionMachine, {
    items: itemSpecs,
    value,
    defaultValue,
    multiple,
    collapsible,
    onValueChange,
  });

  return (
    <View
      data-scope="accordion"
      data-part="root"
      style={{
        borderRadius: look.radii.card,
        backgroundColor: look.colors.content,
        borderWidth: 1,
        borderColor: look.colors.hairline,
        overflow: 'hidden',
      }}
    >
      {items.map((item, idx) => {
        const open = snapshot.value.includes(item.value);
        const isLast = idx === items.length - 1;
        return (
          <View
            key={item.value}
            data-part="item"
            data-state={open ? 'open' : 'closed'}
            style={{
              borderBottomWidth: isLast ? 0 : 1,
              borderBottomColor: look.colors.hairline,
            }}
          >
            <Pressable
              role="button"
              accessibilityRole="button"
              aria-expanded={open}
              aria-disabled={item.disabled || undefined}
              accessibilityState={{ expanded: open, disabled: Boolean(item.disabled) }}
              disabled={item.disabled}
              onPress={() => {
                haptics?.selection?.();
                send({ type: 'TOGGLE', value: item.value });
              }}
              data-part="trigger"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                minHeight: 48,
                paddingHorizontal: 16,
                paddingVertical: 12,
                opacity: item.disabled ? 0.45 : 1,
              }}
            >
              {typeof item.title === 'string' ? (
                <Text style={{ ...look.type.title, flex: 1 }}>{item.title}</Text>
              ) : (
                <View style={{ flex: 1 }}>{item.title}</View>
              )}
              {open ? (
                <ChevronUpIcon color={look.colors.secondary} size={13} />
              ) : (
                <ChevronDownIcon color={look.colors.secondary} size={13} />
              )}
            </Pressable>
            {open ? (
              <View data-part="content" style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
                {typeof item.content === 'string' ? (
                  <Text style={look.type.callout}>{item.content}</Text>
                ) : (
                  item.content
                )}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
