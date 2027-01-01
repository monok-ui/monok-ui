'use client';

import * as React from 'react';
import { createPopoverMachine } from '@monok-ui/core';
import { connectPopover } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from '@monok-ui/adapters/react';
import { Portal } from './portal.js';
import { mergePartProps, useMergedRef } from '@monok-ui/adapters/react';
import { TriggerSlot } from './trigger.js';
import { useMachine } from '@monok-ui/adapters/react';

export interface PopoverProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The button that opens the popover. Text gets wrapped in a button. */
  trigger: React.ReactNode;
  /** Popover content. A function receives `close`. */
  children?: React.ReactNode | ((api: { close: () => void }) => React.ReactNode);
  /** Controlled open state. */
  open?: boolean;
  /** Opens the popover on first render. */
  defaultOpen?: boolean;
  /** Called when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the trigger. */
  align?: FloatingAlign;
  /** Gap between trigger and popover, in pixels. */
  sideOffset?: number;
  /** Element to focus on open. Defaults to the first focusable element. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  {
    trigger,
    children,
    open,
    defaultOpen,
    onOpenChange,
    side = 'bottom',
    align = 'start',
    sideOffset = 8,
    initialFocusRef,
    id,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const generatedId = React.useId();
  const contentId = id ?? generatedId;
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, contentRef);
  const [snapshot, send] = useMachine(createPopoverMachine, { open, defaultOpen, onOpenChange });
  const close = React.useCallback(() => send({ type: 'CLOSE' }), [send]);
  const parts = connectPopover(snapshot, send, {
    id: contentId,
    triggerId: triggerRef.current?.id,
    ariaLabel,
    ariaLabelledBy,
  });

  useFloating({
    open: snapshot.present,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side,
    align,
    sideOffset,
  });
  useOverlayLayer({
    id: contentId,
    kind: 'popover',
    open: snapshot.open,
    contentRef,
    anchorRef: triggerRef,
    initialFocusRef,
    onRequestClose: close,
  });

  return (
    <>
      <TriggerSlot element={trigger} scope="popover" ref={triggerRef} {...toPartProps(parts.trigger, __mkTheme)} />
      {snapshot.present ? (
        <Portal>
          <div
            {...mergePartProps(toPartProps(parts.content), rest)}
            ref={mergedRef}
            style={{ ...FLOATING_STYLE, ...style }}
          >
            {typeof children === 'function' ? children({ close }) : children}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
