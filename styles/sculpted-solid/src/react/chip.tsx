'use client';

import * as React from 'react';
import { connectChip } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CloseIcon } from './icons.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onSelect'> {
  /** Label shown inside the chip. */
  children?: React.ReactNode;
  /** Optional leading icon rendered before the label. */
  icon?: React.ReactNode;
  /** Whether the chip is currently selected. */
  selected?: boolean;
  /** Enables toggle button mode (`aria-pressed`) and runs with the next selected state. */
  onSelectedChange?: (selected: boolean) => void;
  /** Adds a remove button and handles Backspace and Delete while focused. */
  onRemove?: () => void;
  /** Disables toggling and removing the chip. */
  disabled?: boolean;
}

export const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  {
    children,
    icon,
    selected = false,
    onSelectedChange,
    onRemove,
    disabled = false,
    className,
    style,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { t } = useTheme();
  const labelText = typeof children === 'string' ? children : '';
  const hasIcon = isShown(icon);
  const interactive = Boolean(onSelectedChange);
  const removable = Boolean(onRemove);

  const parts = connectChip({
    selected,
    disabled,
    hasIcon,
    interactive,
    removable,
    removeLabel: removable ? t('removeItem', { label: labelText }).trim() : undefined,
    onToggle: onSelectedChange ? () => onSelectedChange(!selected) : undefined,
    onRemove,
  });

  const Trigger = interactive ? 'button' : 'span';

  return (
    <span
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      <Trigger {...toPartProps(parts.trigger, __mkTheme)}>
        {hasIcon ? <span {...toPartProps(parts.icon)}>{icon}</span> : null}
        <span {...toPartProps(parts.label)}>{children}</span>
      </Trigger>
      {removable ? (
        <button {...toPartProps(parts.remove)}>
          <CloseIcon />
        </button>
      ) : null}
    </span>
  );
});
