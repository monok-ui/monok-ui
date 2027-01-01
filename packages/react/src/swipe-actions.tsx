'use client';

import * as React from 'react';
import {
  createSwipeActionsControl,
  toReactProps,
  type SwipeActionRef,
  type SwipeActionsOpen,
  type SwipeActionsSide,
} from '@monok-ui/dom';
import { isShown, mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';

export type { SwipeActionsOpen, SwipeActionsSide };

export interface SwipeAction extends SwipeActionRef {
  /** Optional icon rendered inside the round action button. */
  icon?: React.ReactNode;
}

export interface SwipeActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Actions revealed when swiping toward the inline end. */
  leading?: readonly SwipeAction[];
  /** Actions revealed when swiping toward the inline start. */
  trailing?: readonly SwipeAction[];
  /** Row content shown at rest. */
  children?: React.ReactNode;
  /** Runs the outermost action when swiped past 65% of the row width. */
  fullSwipe?: boolean;
  /** Controlled open side (`'leading'`, `'trailing'`, or `null`). */
  open?: SwipeActionsOpen;
  /** Initial open side when uncontrolled. */
  defaultOpen?: SwipeActionsOpen;
  /** Called when the open side changes. */
  onOpenChange?: (open: SwipeActionsOpen) => void;
}

export const SwipeActions = React.forwardRef<HTMLDivElement, SwipeActionsProps>(
  function SwipeActions(
    {
      leading = [],
      trailing = [],
      children,
      fullSwipe = true,
      open,
      defaultOpen = null,
      onOpenChange,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const [ownOpen, setOwnOpen] = React.useState<SwipeActionsOpen>(defaultOpen);
    const currentOpen = open !== undefined ? open : ownOpen;

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const leadingRef = React.useRef<HTMLDivElement | null>(null);
    const trailingRef = React.useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(ref, rootRef);

    const latestChange = React.useRef<(next: SwipeActionsOpen) => void>(() => {});
    latestChange.current = (next) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    };

    const control = React.useMemo(
      () =>
        createSwipeActionsControl({
          onOpenChange: (next) => latestChange.current(next),
        }),
      []
    );

    const view = { leading, trailing, open: currentOpen, fullSwipe };
    const parts = control.connect(view);

    useIsomorphicLayoutEffect(() => {
      control.setElements({
        root: rootRef.current,
        content: contentRef.current,
        leading: leadingRef.current,
        trailing: trailingRef.current,
      });
      control.sync(view);
    });

    React.useEffect(() => () => control.destroy(), [control]);

    const renderButtons = (actions: readonly SwipeAction[], side: SwipeActionsSide) =>
      actions.map((action, index) => {
        const hasIcon = isShown(action.icon);
        return (
          <button
            key={action.id}
            {...toReactProps(parts.getAction(action, side, index))}
          >
            {hasIcon ? (
              <span data-scope="swipe-actions" data-part="icon" aria-hidden="true">
                {action.icon}
              </span>
            ) : null}
            <span data-scope="swipe-actions" data-part="label">
              {action.label}
            </span>
          </button>
        );
      });

    return (
      <div
        {...mergePartProps(toReactProps(parts.root), rest)}
        className={className}
        style={style}
        ref={mergedRef}
      >
        <div {...toReactProps(parts.content)} ref={contentRef}>
          {children}
        </div>
        {leading.length > 0 ? (
          <div {...toReactProps(parts.leadingActions)} ref={leadingRef}>
            {renderButtons(leading, 'leading')}
          </div>
        ) : null}
        {trailing.length > 0 ? (
          <div {...toReactProps(parts.trailingActions)} ref={trailingRef}>
            {renderButtons(trailing, 'trailing')}
          </div>
        ) : null}
      </div>
    );
  }
);
