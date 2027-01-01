'use client';

import * as React from 'react';
import {
  connectColorWell,
  DEFAULT_COLOR_SWATCHES,
  normalizeHexColor,
  toReactProps,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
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
  const { messages, direction } = useMonokI18n();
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

  const inputProps = toReactProps(parts.customInput);
  const { onInput: ownInput, value: _val, ...restInput } = inputProps;

  const triggerButton = (
    <button
      {...mergePartProps(toReactProps(parts.trigger), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <span {...toReactProps(parts.ring)}>
        <span
          {...toReactProps(parts.swatchPreview)}
          style={{ backgroundColor: currentValue }}
        />
      </span>
    </button>
  );

  if (disabled) return triggerButton;

  return (
    <Popover trigger={triggerButton} aria-label={label ?? messages.chooseColor}>
      <div {...toReactProps(parts.panel)}>
        <div {...toReactProps(parts.grid)}>
          {parts.normalizedSwatches.map((hex, index) => (
            <button
              key={`${hex}-${index}`}
              {...toReactProps(parts.getSwatch(hex, index))}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        <div {...toReactProps(parts.customRow)}>
          <label {...toReactProps(parts.customLabel)}>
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
