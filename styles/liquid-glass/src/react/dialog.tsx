'use client';

import * as React from 'react';
import {
  createDialogMachine,
  type DialogDismissReason,
  type DialogPresentation,
  type PresenceMode,
} from '@monok-ui/core';
import { createDialogControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useDialogPhase, useOverlayLayer } from '@monok-ui/adapters/react';
import { CloseIcon } from './icons.js';
import { Portal } from './portal.js';
import { isShown, mergePartProps, useMergedRef } from '@monok-ui/adapters/react';
import { TriggerSlot } from './trigger.js';
import { useMachine } from '@monok-ui/adapters/react';

type DialogSlot = React.ReactNode | ((api: { close: () => void }) => React.ReactNode);

export interface DialogProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Optional button that opens the dialog. Text gets wrapped in a button. */
  trigger?: React.ReactNode;
  /** Heading, also used as the accessible name. Without it, pass `aria-label`. */
  title?: React.ReactNode;
  /** One or two sentences under the title. */
  description?: React.ReactNode;
  /** Dialog body. A function receives `close`. */
  children?: DialogSlot;
  /** Action row at the bottom. A function receives `close`. */
  footer?: DialogSlot;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the dialog on first render. */
  defaultOpen?: boolean;
  /** Called when the dialog opens or closes, with the reason for closing. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
  /** Maximum width: 400, 520 or 720 pixels. `full` covers the screen. */
  size?: 'sm' | 'md' | 'lg' | 'full';
  /** `sheet` attaches the panel to the bottom edge. */
  presentation?: DialogPresentation;
  /** Shows the close button in the corner. */
  closeButton?: boolean;
  /** Closes when the backdrop is clicked. */
  closeOnBackdrop?: boolean;
  /** Closes on Escape. */
  closeOnEscape?: boolean;
  /** Element to focus on open. Defaults to the first focusable element. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Keeps Tab inside the dialog. */
  trapFocus?: boolean;
  /** Stops the page behind from scrolling. */
  lockScroll?: boolean;
  /** `animated` keeps the panel mounted until its closing animation ends. */
  presenceMode?: PresenceMode;
}

export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    trigger,
    title,
    description,
    children,
    footer,
    open,
    defaultOpen,
    onOpenChange,
    size = 'sm',
    presentation,
    closeButton = true,
    closeOnBackdrop = true,
    closeOnEscape = true,
    initialFocusRef,
    trapFocus = true,
    lockScroll = true,
    presenceMode,
    id,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const contentId = id ?? generatedId;
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, contentRef);
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [snapshot, send] = useMachine(createDialogMachine, {
    open,
    defaultOpen,
    onOpenChange,
    presentation,
    closeOnBackdrop,
    closeOnEscape,
    presenceMode,
  });
  const close = React.useCallback(
    () => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' }),
    [send]
  );
  const control = React.useMemo(
    () => createDialogControl({ id: contentId, send }),
    [contentId, send]
  );
  const parts = control.connect(snapshot, {
    hasTitle: isShown(title),
    hasDescription: isShown(description),
    ariaLabelledBy,
    ariaDescribedBy,
    closeLabel: messages.close,
  });

  useOverlayLayer({
    id: contentId,
    kind: 'dialog',
    open: snapshot.open,
    contentRef,
    anchorRef: triggerRef,
    initialFocusRef,
    trapFocus,
    lockScroll,
    closeOnEscape,
    onRequestClose: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
  });

  useDialogPhase(contentRef, snapshot, send);

  const renderSlot = (slot: DialogSlot) => (typeof slot === 'function' ? slot({ close }) : slot);
  const content = { ...toPartProps(parts.content), 'data-size': size };

  return (
    <>
      {trigger ? (
        <TriggerSlot element={trigger} scope="dialog" ref={triggerRef} {...toPartProps(parts.trigger, __mkTheme)} />
      ) : null}
      {snapshot.present ? (
        <Portal>
          <div {...toPartProps(parts.backdrop)}>
            <div {...mergePartProps(content, rest)} ref={mergedRef}>
              {isShown(title) ? <h2 {...toPartProps(parts.title)}>{title}</h2> : null}
              {isShown(description) ? <p {...toPartProps(parts.description)}>{description}</p> : null}
              {renderSlot(children)}
              {footer ? <div {...toPartProps(parts.footer)}>{renderSlot(footer)}</div> : null}
              {closeButton ? (
                <button {...toPartProps(parts.closeTrigger)}>
                  <CloseIcon />
                </button>
              ) : null}
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
});
