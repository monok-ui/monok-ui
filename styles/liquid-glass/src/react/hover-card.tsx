'use client';

import * as React from 'react';
import { createHoverCardMachine } from '@monok-ui/core';
import { connectHoverCard } from '@monok-ui/dom';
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

export interface HoverCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The link the card belongs to. */
  trigger: React.ReactNode;
  /** Card content. Never put the only copy of important information here. */
  children?: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Shows the card on first render. */
  defaultOpen?: boolean;
  /** Called when the card opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Turns the card off. */
  disabled?: boolean;
  /** Time before showing, in milliseconds. */
  openDelayMs?: number;
  /** Time before hiding, in milliseconds. */
  closeDelayMs?: number;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the link. */
  align?: FloatingAlign;
}

export const HoverCard = React.forwardRef<HTMLDivElement, HoverCardProps>(function HoverCard(
  {
    trigger,
    children,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    openDelayMs = 500,
    closeDelayMs = 200,
    side = 'bottom',
    align = 'start',
    id,
    style,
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
  const [snapshot, send] = useMachine(createHoverCardMachine, {
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    openDelayMs,
    closeDelayMs,
  });
  const parts = connectHoverCard(snapshot, send, { id: contentId });

  useFloating({
    open: snapshot.open,
    anchorRef: triggerRef,
    floatingRef: contentRef,
    side,
    align,
    sideOffset: 8,
  });
  useOverlayLayer({
    id: contentId,
    kind: 'hovercard',
    open: snapshot.open,
    contentRef,
    anchorRef: triggerRef,
    onRequestClose: () => send({ type: 'ESCAPE' }),
  });

  return (
    <>
      <TriggerSlot element={trigger} scope="hover-card" ref={triggerRef} {...toPartProps(parts.trigger, __mkTheme)} />
      {snapshot.open ? (
        <Portal>
          <div
            {...mergePartProps(toPartProps(parts.content), rest)}
            ref={mergedRef}
            style={{ ...FLOATING_STYLE, ...style }}
          >
            {children}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
