'use client';

import * as React from 'react';
import { connectMessageBar, syncMessageBarHeight } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface MessageBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Controlled draft text. */
  value?: string;
  /** Initial draft text when uncontrolled. */
  defaultValue?: string;
  /** Called whenever the draft text changes. */
  onValueChange?: (value: string) => void;
  /** Called with the draft text when the user submits. */
  onSend?: (value: string) => void;
  /** Placeholder and accessible label for the text input. */
  placeholder?: string;
  /** Accessible label for the round send button. */
  sendLabel?: string;
  /** Disables typing and sending. */
  disabled?: boolean;
  /** Optional control rendered before the glass pill field. */
  leading?: React.ReactNode;
  /** Optional control rendered after the glass pill field. */
  trailing?: React.ReactNode;
}

import { SendArrowIcon } from './icons.js';

export const MessageBar = React.forwardRef<HTMLDivElement, MessageBarProps>(function MessageBar(
  {
    value,
    defaultValue = '',
    onValueChange,
    onSend,
    placeholder,
    sendLabel,
    disabled = false,
    leading,
    trailing,
    className,
    style,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const currentValue = value !== undefined ? value : innerValue;
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const composingRef = React.useRef(false);

  const handleSend = React.useCallback((liveValue?: string) => {
    const text = liveValue ?? currentValue;
    if (disabled || text.trim().length === 0) return;
    onSend?.(text);
    if (value === undefined) {
      setInnerValue('');
      const el = textareaRef.current;
      if (el) {
        el.value = '';
        syncMessageBarHeight(el);
        el.focus();
      }
    } else {
      textareaRef.current?.focus();
    }
  }, [disabled, currentValue, onSend, value]);

  // Not a layout effect, which would warn while rendering on a server.
  React.useEffect(() => {
    if (textareaRef.current) syncMessageBarHeight(textareaRef.current);
  }, [currentValue]);

  const parts = connectMessageBar({
    value: currentValue,
    placeholder: placeholder ?? messages.messagePlaceholder,
    sendLabel: sendLabel ?? messages.send,
    disabled,
    isComposing: () => composingRef.current,
    onCompositionChange: (flag) => {
      composingRef.current = flag;
    },
    onInput: (next) => {
      if (value === undefined) setInnerValue(next);
      onValueChange?.(next);
    },
    onSend: handleSend,
  });

  const inputProps = toPartProps(parts.input);
  const { onInput: ownInput, value: _value, ...restInputProps } = inputProps;

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {isShown(leading) ? <div {...toPartProps(parts.leading)}>{leading}</div> : null}
      <div {...toPartProps(parts.field)}>
        <textarea
          {...restInputProps}
          ref={textareaRef}
          value={currentValue}
          onChange={(event) => {
            (ownInput as ((e: React.ChangeEvent<HTMLTextAreaElement>) => void) | undefined)?.(event);
          }}
        />
        <button {...toPartProps(parts.send)}>
          <SendArrowIcon />
        </button>
      </div>
      {isShown(trailing) ? <div {...toPartProps(parts.trailing)}>{trailing}</div> : null}
    </div>
  );
});
