'use client';

import * as React from 'react';
import { createSelectMachine, type SelectOptionSpec } from '@monok-ui/core';
import { createSelectControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from '@monok-ui/adapters/react';
import { ChevronIcon } from './icons.js';
import { FieldLabel, FieldMessages, OptionRow } from './parts.js';
import { Portal } from './portal.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface SelectItem extends SelectOptionSpec {
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Second line under the label. */
  description?: React.ReactNode;
}

export interface SelectProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'defaultValue' | 'children' | 'onChange' | 'type'
  > {
  /** Options to choose from. */
  items: SelectItem[];
  /** Controlled value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the list on first render. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Visible label. Without it, pass `aria-label`. */
  label?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Announces the field as required. */
  required?: boolean;
  /** Text shown before a value is chosen. */
  placeholder?: string;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the trigger. */
  align?: FloatingAlign;
}

export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    id,
    items,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    label,
    description,
    error,
    invalid,
    required,
    placeholder,
    side = 'bottom',
    align = 'start',
    disabled,
    name,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, triggerRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [snapshot, send] = useMachine(createSelectMachine, {
    items,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
  });
  const control = React.useMemo(
    () => createSelectControl({ id: controlId, send }),
    [controlId, send]
  );
  const parts = control.connect(snapshot, {
    items,
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    invalid,
    required,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });
  const selected = items.find((item) => item.value === snapshot.value);

  useFloating({
    open: snapshot.present,
    anchorRef: triggerRef,
    floatingRef: listRef,
    side,
    align,
    sideOffset: 6,
    matchWidth: true,
  });
  useOverlayLayer({
    id: control.listId,
    kind: 'listbox',
    open: snapshot.open,
    contentRef: listRef,
    anchorRef: triggerRef,
    onRequestClose: () => send({ type: 'CLOSE' }),
  });
  useFormReset(triggerRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? null });
  });
  React.useEffect(() => {
    control.reveal(snapshot, items, listRef.current);
  }, [control, snapshot.open, snapshot.highlightedValue]);

  return (
    <div data-scope="select" data-part="root" data-mode={__mkTheme.mode} data-preset={__mkTheme.preset} className={[`mk-glass mk-glass-select`, className].filter(Boolean).join(' ')} style={style}>
      <FieldLabel parts={parts} label={label} />
      <button {...mergePartProps(toPartProps(parts.trigger, __mkTheme), rest)} ref={mergedRef}>
        <span data-scope="select" data-part="value" className="mk-glass-select-value">
          {selected?.icon}
          <span>{selected?.label ?? placeholder ?? messages.selectPlaceholder}</span>
        </span>
        <span data-scope="select" data-part="chevron" className="mk-glass-select-chevron">
          <ChevronIcon />
        </span>
      </button>
      {name ? <input type="hidden" name={name} value={snapshot.value ?? ''} disabled={disabled} /> : null}
      <FieldMessages parts={parts} error={error} description={description} />
      {snapshot.present ? (
        <Portal>
          <div {...toPartProps(parts.listbox)} ref={listRef} style={FLOATING_STYLE}>
            {items.map((item, index) => (
              <OptionRow
                key={item.value}
                part={parts.getOption(index)}
                item={item}
                selected={item.value === snapshot.value}
              />
            ))}
          </div>
        </Portal>
      ) : null}
    </div>
  );
});
