'use client';

import * as React from 'react';
import { createComboboxMachine, type ComboboxOption } from '@monok-ui/core';
import { createComboboxControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from '@monok-ui/adapters/react';
import { ChevronIcon, CloseIcon } from './icons.js';
import { FieldLabel, FieldMessages, OptionRow } from './parts.js';
import { Portal } from './portal.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface ComboboxItem extends ComboboxOption {
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Second line under the label. */
  description?: React.ReactNode;
}

export interface ComboboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'size' | 'children' | 'type'
  > {
  /** Options to search. `keywords` match without being shown. */
  items: ComboboxItem[];
  /** Controlled value. Pass an empty string for no selection. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen value, or an empty string when cleared. */
  onValueChange?: (value: string) => void;
  /** Controlled search text. */
  inputValue?: string;
  /** Called as the search text changes. */
  onInputValueChange?: (text: string) => void;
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
  /** Shown when nothing matches. */
  emptyLabel?: React.ReactNode;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the field. */
  align?: FloatingAlign;
}

export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    id,
    items,
    value,
    defaultValue,
    onValueChange,
    inputValue,
    onInputValueChange,
    open,
    defaultOpen,
    onOpenChange,
    label,
    description,
    error,
    invalid,
    emptyLabel,
    side = 'bottom',
    align = 'start',
    disabled,
    required,
    name,
    placeholder,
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
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const fieldRef = React.useRef<HTMLDivElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  // The machine only needs the searchable fields; icons and descriptions stay in React.
  const options = React.useMemo<ComboboxOption[]>(
    () =>
      items.map((item) => ({
        value: item.value,
        label: item.label,
        keywords: item.keywords,
        disabled: item.disabled,
      })),
    [items]
  );
  const [snapshot, send] = useMachine(createComboboxMachine, {
    items: options,
    value,
    defaultValue,
    onValueChange,
    inputValue,
    onInputValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
  });
  const control = React.useMemo(
    () => createComboboxControl({ id: controlId, send, getInput: () => inputRef.current }),
    [controlId, send]
  );
  const parts = control.connect(snapshot, {
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(error),
    invalid,
    required,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    placeholder: placeholder ?? messages.comboboxPlaceholder,
    clearLabel: messages.clear,
    toggleLabel: messages.showOptions,
  });
  const { onInput, ...input } = toPartProps(parts.input);

  useFloating({
    open: snapshot.open,
    anchorRef: fieldRef,
    floatingRef: panelRef,
    side,
    align,
    sideOffset: 6,
    matchWidth: true,
  });
  useOverlayLayer({
    id: control.listId,
    kind: 'listbox',
    open: snapshot.open,
    contentRef: panelRef,
    anchorRef: fieldRef,
    onRequestClose: () => send({ type: 'CLOSE' }),
  });
  useFormReset(inputRef, () => {
    if (value === undefined) send({ type: 'SYNC_EXTERNAL', value: defaultValue ?? null });
  });
  React.useEffect(() => {
    control.reveal(snapshot, panelRef.current);
  }, [control, snapshot.open, snapshot.highlightedValue]);

  return (
    <div data-scope="combobox" data-part="root" data-mode={__mkTheme.mode} data-preset={__mkTheme.preset} className={[`mk-solid mk-solid-combobox`, className].filter(Boolean).join(' ')} style={style}>
      <FieldLabel parts={parts} label={label} />
      <div {...toPartProps(parts.field)} ref={fieldRef}>
        <input {...mergePartProps({ ...input, onChange: onInput }, rest)} ref={mergedRef} />
        {snapshot.inputValue && !disabled ? (
          <button {...toPartProps(parts.clearTrigger)}>
            <CloseIcon />
          </button>
        ) : null}
        <button {...toPartProps(parts.toggleTrigger)}>
          <ChevronIcon />
        </button>
      </div>
      {name ? <input type="hidden" name={name} value={snapshot.value ?? ''} disabled={disabled} /> : null}
      <FieldMessages parts={parts} error={error} description={description} />
      {snapshot.open ? (
        <Portal>
          <div {...toPartProps(parts.panel)} ref={panelRef} style={FLOATING_STYLE}>
            <div {...toPartProps(parts.listbox)}>
              {snapshot.filteredItems.map((option, index) => (
                <OptionRow
                  key={option.value}
                  part={parts.getOption(index)}
                  item={items.find((item) => item.value === option.value) ?? option}
                  selected={option.value === snapshot.value}
                />
              ))}
            </div>
            <div {...toPartProps(parts.empty)}>
              {snapshot.filteredItems.length === 0 ? emptyLabel ?? messages.noResults : null}
            </div>
          </div>
        </Portal>
      ) : null}
    </div>
  );
});
