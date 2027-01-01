'use client';

import * as React from 'react';
import { createTooltipMachine } from '@monok-ui/core';
import { connectTooltip, toReactProps } from '@monok-ui/dom';
import {
  FLOATING_STYLE,
  useFloating,
  useOverlayLayer,
  type FloatingAlign,
  type FloatingSide,
} from '@monok-ui/adapters/react';
import { Portal } from './internal/portal.js';
import { TriggerSlot } from './internal/trigger.js';
import { useMachine } from './use-machine.js';

export interface TooltipProps {
  /** Short text. Never put the only copy of important information here. */
  content: React.ReactNode;
  /** The element the tooltip describes. It must accept a ref. */
  children: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Shows the tooltip on first render. */
  defaultOpen?: boolean;
  /** Called when the tooltip shows or hides. */
  onOpenChange?: (open: boolean) => void;
  /** Turns the tooltip off. */
  disabled?: boolean;
  /** Hover time before showing, in milliseconds. Keyboard focus shows it at once. */
  openDelayMs?: number;
  /** Time before hiding, in milliseconds. */
  closeDelayMs?: number;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the element. */
  align?: FloatingAlign;
}

export function Tooltip({
  content,
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  openDelayMs,
  closeDelayMs,
  side = 'top',
  align = 'center',
}: TooltipProps): React.ReactElement {
  const tipId = React.useId();
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const tipRef = React.useRef<HTMLDivElement | null>(null);
  const [snapshot, send] = useMachine(createTooltipMachine, {
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    openDelayMs,
    closeDelayMs,
  });
  const parts = connectTooltip(snapshot, send, { id: tipId });

  useFloating({ open: snapshot.open, anchorRef, floatingRef: tipRef, side, align, sideOffset: 8 });
  useOverlayLayer({
    id: tipId,
    kind: 'tooltip',
    open: snapshot.open,
    contentRef: tipRef,
    anchorRef,
    onRequestClose: () => send({ type: 'ESCAPE' }),
  });

  return (
    <>
      <TriggerSlot element={children} scope="tooltip" ref={anchorRef} {...toReactProps(parts.trigger)} />
      {snapshot.open ? (
        <Portal>
          <div {...toReactProps(parts.content)} ref={tipRef} style={FLOATING_STYLE}>
            {content}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
