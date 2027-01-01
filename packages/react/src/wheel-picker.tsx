'use client';

import * as React from 'react';
import {
  attachWheelColumn,
  clearWheelTypeahead,
  connectWheelPicker,
  createWheelTypeahead,
  resolveWheelValue,
  toReactProps,
  type WheelColumn,
  type WheelItem,
  type WheelValue,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { mergePartProps, useIsomorphicLayoutEffect } from '@monok-ui/adapters/react';

export type { WheelColumn, WheelItem, WheelValue };

export interface WheelPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Column definitions displayed side by side. */
  columns: readonly WheelColumn[];
  /** Controlled selected value per column id. */
  value?: WheelValue;
  /** Initial selected value per column id when uncontrolled. */
  defaultValue?: WheelValue;
  /** Called with the full value map whenever a column changes. */
  onValueChange?: (value: WheelValue) => void;
  /** Disables interaction across all columns. */
  disabled?: boolean;
}

export const WheelPicker = React.forwardRef<HTMLDivElement, WheelPickerProps>(function WheelPicker(
  {
    columns,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    id,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const baseId = id ?? generatedId;
  const { messages } = useMonokI18n();
  const [innerValue, setInnerValue] = React.useState<WheelValue>(() =>
    resolveWheelValue(columns, defaultValue)
  );
  const currentValue = React.useMemo(
    () => resolveWheelValue(columns, value !== undefined ? value : innerValue),
    [columns, value, innerValue]
  );

  const listRefs = React.useRef(new Map<string, HTMLDivElement>());
  const controllers = React.useRef(new Map<string, ReturnType<typeof attachWheelColumn>>());
  const latestColumns = React.useRef(columns);
  const latestValue = React.useRef(currentValue);
  const latestControlled = React.useRef(value !== undefined);
  const latestOnChange = React.useRef(onValueChange);
  const typeaheadRef = React.useRef(createWheelTypeahead());

  latestColumns.current = columns;
  latestValue.current = currentValue;
  latestControlled.current = value !== undefined;
  latestOnChange.current = onValueChange;

  const commit = React.useCallback((columnId: string, nextItemValue: string) => {
    const prev = latestValue.current;
    if (prev[columnId] === nextItemValue) return;
    const next = { ...prev, [columnId]: nextItemValue };
    if (!latestControlled.current) setInnerValue(next);
    latestOnChange.current?.(next);
  }, []);

  React.useEffect(() => () => clearWheelTypeahead(typeaheadRef.current), []);

  const columnIdsKey = columns.map((col) => col.id).join('\0');
  React.useEffect(() => {
    const activeControllers = controllers.current;
    for (const [colId, ctrl] of activeControllers) {
      if (!columns.some((col) => col.id === colId)) {
        ctrl.destroy();
        activeControllers.delete(colId);
      }
    }
    for (const col of columns) {
      const el = listRefs.current.get(col.id);
      if (!el || activeControllers.has(col.id)) continue;
      const ctrl = attachWheelColumn(el, {
        getItems: () => latestColumns.current.find((entry) => entry.id === col.id)?.items ?? [],
        onSnap: (itemValue) => commit(col.id, itemValue),
      });
      activeControllers.set(col.id, ctrl);
      const initialIdx = col.items.findIndex((item) => item.value === latestValue.current[col.id]);
      if (initialIdx >= 0) ctrl.syncIndex(initialIdx);
    }
  }, [columnIdsKey, commit, columns]);

  React.useEffect(() => {
    const activeControllers = controllers.current;
    return () => {
      for (const ctrl of activeControllers.values()) ctrl.destroy();
      activeControllers.clear();
    };
  }, []);

  const parts = connectWheelPicker(
    {
      id: baseId,
      columns,
      value: currentValue,
      disabled,
      label: ariaLabel ?? messages.wheelPicker,
      onSelect: (columnId, itemValue, index) => {
        commit(columnId, itemValue);
        controllers.current.get(columnId)?.syncIndex(index);
      },
    },
    typeaheadRef.current
  );

  useIsomorphicLayoutEffect(() => {
    for (const col of columns) {
      controllers.current.get(col.id)?.syncIndex(parts.getActiveIndex(col));
    }
  });

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      id={id}
      className={className}
      style={style}
      ref={ref}
    >
      <div {...toReactProps(parts.highlight)} />
      {columns.map((column) => (
        <div key={column.id} {...toReactProps(parts.getColumn(column))}>
          <div
            {...toReactProps(parts.getList(column))}
            ref={(el) => {
              if (el) listRefs.current.set(column.id, el);
              else listRefs.current.delete(column.id);
            }}
          >
            {column.items.map((item, index) => (
              <div key={item.value} {...toReactProps(parts.getItem(column, item, index))}>
                <span {...toReactProps(parts.getItemLabel())}>{item.label}</span>
              </div>
            ))}
          </div>
          {column.suffix ? <span {...toReactProps(parts.getSuffix())}>{column.suffix}</span> : null}
        </div>
      ))}
    </div>
  );
});
