'use client';

import * as React from 'react';
import { connectColorWell, DEFAULT_COLOR_SWATCHES, normalizeHexColor } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Popover } from './popover.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export interface ColorWellProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** Controlled hex color (`#RRGGBB`). */
  value?: string;
  /** Initial hex color when uncontrolled. */
  defaultValue?: string;
  /** Called with an uppercase `#RRGGBB` string when a color is selected. */
  onValueChange?: (hex: string) => void;
  /** Accessible name for the color well and swatch radio group. */
  label?: string;
  /** Preset hex colors displayed inside the popover grid. */
  swatches?: readonly string[];
  /** Disables opening the picker. */
  disabled?: boolean;
}

export const ColorWell = React.forwardRef<HTMLButtonElement, ColorWellProps>(function ColorWell(
  {
    value,
    defaultValue = '#007AFF',
    onValueChange,
    label,
    swatches = DEFAULT_COLOR_SWATCHES,
    disabled = false,
    className,
    style,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { messages, direction } = useTheme();
  const [innerValue, setInnerValue] = React.useState(() => normalizeHexColor(defaultValue));
  const currentValue = value !== undefined ? normalizeHexColor(value) : innerValue;

  const commit = React.useCallback(
    (next: string) => {
      const hex = normalizeHexColor(next, currentValue);
      if (value === undefined) setInnerValue(hex);
      if (hex !== currentValue) onValueChange?.(hex);
    },
    [value, currentValue, onValueChange]
  );

  const parts = connectColorWell({
    value: currentValue,
    label: label ?? messages.chooseColor,
    customLabel: messages.customColor,
    disabled,
    swatches,
    direction,
    onSelect: commit,
  });

  const inputProps = toPartProps(parts.customInput);
  const { onInput: ownInput, value: _val, ...restInput } = inputProps;

  const triggerButton = (
    <button
      {...mergePartProps(toPartProps(parts.trigger, __mkTheme), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <span {...toPartProps(parts.ring)}>
        <span
          {...toPartProps(parts.swatchPreview)}
          style={{ backgroundColor: currentValue }}
        />
      </span>
    </button>
  );

  if (disabled) return triggerButton;

  return (
    <Popover trigger={triggerButton} aria-label={label ?? messages.chooseColor}>
      <div {...toPartProps(parts.panel)}>
        <div {...toPartProps(parts.grid)}>
          {parts.normalizedSwatches.map((hex, index) => (
            <button
              key={`${hex}-${index}`}
              {...toPartProps(parts.getSwatch(hex, index))}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        <div {...toPartProps(parts.customRow)}>
          <label {...toPartProps(parts.customLabel)}>
            <span>{messages.customColor}</span>
            <input
              {...restInput}
              value={currentValue}
              onChange={(event) => {
                (ownInput as ((e: React.ChangeEvent<HTMLInputElement>) => void) | undefined)?.(event);
              }}
            />
          </label>
        </div>
      </div>
    </Popover>
  );
});
