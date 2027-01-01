'use client';

import * as React from 'react';
import { createInputMachine } from '@monok-ui/core';
import { createSearchFieldControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CloseIcon, SearchIcon } from './icons.js';
import { mergePartProps, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface SearchFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'type' | 'size' | 'onSubmit'> {
  /** Controlled text. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
  /** Called with the text on Enter. */
  onSubmit?: (value: string) => void;
  /** Shows a Cancel button while the field is in use. It clears the field and leaves it. */
  cancelable?: boolean;
  /** Called after Cancel. */
  onCancel?: () => void;
}

export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { id, value, defaultValue, onValueChange, onSubmit, cancelable = false, onCancel, name, placeholder, disabled, className, style, 'aria-label': label, ...rest },
  ref
) {
  const generatedId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [snapshot, send] = useMachine(createInputMachine, { value, defaultValue, disabled, clearable: true, onValueChange });
  const control = createSearchFieldControl({ send, getInput: () => inputRef.current, onSubmit, onCancel });
  const parts = control.connect(snapshot, {
    id: id ?? generatedId,
    label: label ?? messages.search,
    placeholder: placeholder ?? messages.search,
    clearLabel: messages.clear,
    name,
  });
  const { onInput, ...input } = toPartProps(parts.input);
  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), { className })} style={style}>
      <div {...toPartProps(parts.field)}>
        <span {...toPartProps(parts.icon)}>
          <SearchIcon />
        </span>
        <input {...mergePartProps({ ...input, onChange: onInput }, rest)} ref={mergedRef} />
        {snapshot.value && !snapshot.disabled ? (
          <button {...toPartProps(parts.clear)}>
            <CloseIcon />
          </button>
        ) : null}
      </div>
      {cancelable && (snapshot.focused || snapshot.value) ? (
        <button {...toPartProps(parts.cancel)}>{messages.cancel}</button>
      ) : null}
    </div>
  );
});
