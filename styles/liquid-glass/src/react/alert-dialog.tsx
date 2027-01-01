'use client';

import * as React from 'react';
import type { DialogDismissReason } from '@monok-ui/core';
import { Button } from './button.js';
import { Dialog } from './dialog.js';
import { useTheme } from './theme.js';

export interface AlertDialogProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Optional button that opens the question. Text gets wrapped in a button. */
  trigger?: React.ReactNode;
  /** The question, such as "Delete this project?". */
  title: React.ReactNode;
  /** What happens after confirming. */
  description?: React.ReactNode;
  /** More content under the description. */
  children?: React.ReactNode;
  /** Text of the confirm button. Name the action, such as "Delete". */
  confirmLabel?: React.ReactNode;
  /** Text of the cancel button. */
  cancelLabel?: React.ReactNode;
  /** Colors the confirm button as a warning. For actions that cannot be undone. */
  destructive?: boolean;
  /** Runs on confirm. Return a promise and the question stays open until it resolves. */
  onConfirm?: () => void | Promise<void>;
  /** Called when `onConfirm` throws or rejects. The question then stays open. */
  onError?: (error: unknown) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the question on first render. */
  defaultOpen?: boolean;
  /** Called when the question opens or closes, with the reason for closing. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
}

export const AlertDialog = React.forwardRef<HTMLDivElement, AlertDialogProps>(function AlertDialog(
  {
    trigger,
    title,
    description,
    children,
    confirmLabel,
    cancelLabel,
    destructive = false,
    onConfirm,
    onError,
    open,
    defaultOpen = false,
    onOpenChange,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const cancelRef = React.useRef<HTMLButtonElement | null>(null);
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const [pending, setPending] = React.useState(false);
  const isOpen = open ?? ownOpen;
  const change = (next: boolean, reason?: DialogDismissReason) => {
    // The action is already running, so leaving now would only hide it.
    if (pending && !next && reason !== 'programmatic') return;
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next, reason);
  };
  const latestChange = React.useRef(change);
  latestChange.current = change;

  return (
    <Dialog
      {...rest}
      ref={ref}
      role="alertdialog"
      trigger={trigger}
      title={title}
      description={description}
      open={isOpen}
      onOpenChange={change}
      closeButton={false}
      closeOnBackdrop={false}
      initialFocusRef={cancelRef}
      footer={({ close }) => (
        <>
          <Button ref={cancelRef} variant="surface" disabled={pending} onClick={close}>
            {cancelLabel ?? messages.cancel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onPress={async () => {
              setPending(true);
              try {
                await onConfirm?.();
              } finally {
                setPending(false);
              }
            }}
            onComplete={() => latestChange.current(false, 'programmatic')}
            onError={onError}
          >
            {confirmLabel ?? messages.confirm}
          </Button>
        </>
      )}
    >
      {children}
    </Dialog>
  );
});
