'use client';

import * as React from 'react';
import type { FloatingSide } from '@monok-ui/core';
import { bindTip, connectTip, FLOATING_STYLE, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { CloseIcon } from './internal/icons.js';
import { Portal, useHydrated } from './internal/portal.js';
import { isShown, mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';
import { TriggerSlot } from './internal/trigger.js';

export interface TipAction {
  /** Identifies the action button. */
  id: string;
  /** Text of the action button. */
  label: string;
  /** Called when the action is pressed. */
  onSelect: () => void;
}

export interface TipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Element or trigger slot the tip points at. Ignored when `inline`. */
  target?: React.ReactNode | HTMLElement | null;
  /** Short heading of the hint. */
  title?: React.ReactNode;
  /** Supporting explanation text. */
  description?: React.ReactNode;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Action buttons shown below the text. */
  actions?: readonly TipAction[];
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Called when the tip opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side relative to the target. Flips when space runs out. */
  side?: FloatingSide;
  /** Renders as a plain card inside the page instead of floating with an arrow. */
  inline?: boolean;
}

const isElement = (value: unknown): value is HTMLElement =>
  typeof HTMLElement !== 'undefined' && value instanceof HTMLElement;

export const Tip = React.forwardRef<HTMLDivElement, TipProps>(function Tip(
  {
    target,
    title,
    description,
    icon,
    actions,
    open,
    defaultOpen = true,
    onOpenChange,
    side = 'bottom',
    inline = false,
    id,
    style,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const tipId = id ?? generatedId;
  const { messages } = useMonokI18n();
  const hydrated = useHydrated();
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, panelRef);
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const isOpen = open ?? ownOpen;
  const targetIsEl = isElement(target);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );

  const close = React.useCallback(() => setOpen(false), [setOpen]);

  useIsomorphicLayoutEffect(() => {
    const anchor = targetIsEl ? target : anchorRef.current;
    const panel = panelRef.current;
    if (inline || !isOpen || !hydrated || !anchor || !panel) return;
    return bindTip({ anchor, panel, side, onEscape: close });
  }, [inline, isOpen, hydrated, targetIsEl, target, side, close]);

  const parts = connectTip(
    {
      id: tipId,
      title: isShown(title) ? (typeof title === 'string' ? title : 'tip') : undefined,
      closeLabel: messages.close,
      inline,
      actionCount: actions?.length ?? 0,
    },
    close
  );

  const panelNode = isOpen ? (
    <div
      {...mergePartProps(toReactProps(parts.panel), rest)}
      ref={mergedRef}
      style={inline ? style : { ...FLOATING_STYLE, ...style }}
    >
      {!inline ? (
        <svg {...toReactProps(parts.frame)}>
          <path />
        </svg>
      ) : null}
      <div {...toReactProps(parts.body)}>
        {isShown(icon) ? <span {...toReactProps(parts.icon)}>{icon}</span> : null}
        <div {...toReactProps(parts.text)}>
          {isShown(title) ? <div {...toReactProps(parts.title)}>{title}</div> : null}
          {isShown(description) ? <div {...toReactProps(parts.description)}>{description}</div> : null}
        </div>
      </div>
      <button {...toReactProps(parts.close)}>
        <span data-scope="tip" data-part="close-circle" aria-hidden="true">
          <CloseIcon />
        </span>
      </button>
      {actions && actions.length > 0 ? (
        <div {...toReactProps(parts.actions)}>
          {actions.map((action) => (
            <button key={action.id} {...toReactProps(parts.getAction(action, action.onSelect))}>
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  ) : null;

  if (inline) return panelNode;

  return (
    <>
      {!targetIsEl && isShown(target) ? (
        <TriggerSlot
          element={target}
          scope="tip"
          ref={anchorRef}
          onClick={() => setOpen(!isOpen)}
        />
      ) : null}
      {isOpen ? <Portal>{panelNode}</Portal> : null}
    </>
  );
});
