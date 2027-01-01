'use client';

import * as React from 'react';
import type { DialogDismissReason } from '@monok-ui/core';
import { connectActionSheet, type ActionSheetItemRef } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Dialog } from './dialog.js';

export type ActionSheetItem = ActionSheetItemRef;
export type ActionSheetOption = ActionSheetItem;

export interface ActionSheetProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'onSelect'> {
  /** Optional button that opens the action sheet. */
  trigger?: React.ReactNode;
  /** Optional heading shown at the top of the panel. */
  title?: React.ReactNode;
  /** Optional supporting text shown under the title. */
  description?: React.ReactNode;
  /** Actions rendered as pill rows in the panel. */
  items: readonly ActionSheetItem[];
  /** Called with the selected item's id when an action is chosen. */
  onSelect?: (id: string) => void;
  /** Label for the final cancel button. Defaults to the built-in cancel text. */
  cancelLabel?: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the action sheet on first render. */
  defaultOpen?: boolean;
  /** Called when the action sheet opens or closes, with the dismissal reason. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
}

export const ActionSheet = React.forwardRef<HTMLDivElement, ActionSheetProps>(function ActionSheet(
  {
    trigger,
    title,
    description,
    items,
    onSelect,
    cancelLabel,
    open,
    defaultOpen = false,
    onOpenChange,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const isOpen = open ?? ownOpen;

  const change = (next: boolean, reason?: DialogDismissReason) => {
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next, reason);
  };

  return (
    <Dialog
      {...rest}
      ref={ref}
      trigger={trigger}
      title={title}
      description={description}
      open={isOpen}
      onOpenChange={change}
      presentation="sheet"
      presenceMode="animated"
      closeButton={false}
      closeOnBackdrop={true}
      closeOnEscape={true}
      data-action-sheet="true"
    >
      {({ close }) => {
        const parts = connectActionSheet({ items, onSelect, onClose: close });
        return (
          <div {...toPartProps(parts.list)}>
            {items.map((item) => (
              <button key={item.id} {...toPartProps(parts.getItem(item))}>
                {item.label}
              </button>
            ))}
            <button {...toPartProps(parts.cancel)}>{cancelLabel ?? messages.cancel}</button>
          </div>
        );
      }}
    </Dialog>
  );
});
