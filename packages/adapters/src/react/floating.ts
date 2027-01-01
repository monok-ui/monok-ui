'use client';

import * as React from 'react';
import type { DialogEvent, DialogSnapshot, FloatingAlign, FloatingSide } from '@monok-ui/core';
import {
  bindFloating,
  finishDialogPhase,
  getOverlayManager,
  OVERLAY_POLICY,
  type FloatingPoint,
  type OverlayDismissReason,
} from '@monok-ui/dom';
import { useHydrated } from './portal.js';

export { FLOATING_STYLE } from '@monok-ui/dom';
export type { FloatingAlign, FloatingSide };

const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

type ElementRef = React.RefObject<HTMLElement | null>;

/** Positions a mounted popup next to its anchor for as long as it is open. */
export function useFloating(options: {
  open: boolean;
  anchorRef: ElementRef;
  floatingRef: ElementRef;
  side: FloatingSide;
  align: FloatingAlign;
  sideOffset: number;
  matchWidth?: boolean;
  /** Opens here instead of next to the anchor. */
  point?: FloatingPoint;
}): void {
  const { open, anchorRef, floatingRef, side, align, sideOffset, matchWidth, point } = options;
  const hydrated = useHydrated();
  useIsomorphicLayoutEffect(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!open || !hydrated || !anchor || !floating) return;
    return bindFloating({ anchor, floating, side, align, sideOffset, matchWidth, point });
  }, [open, hydrated, anchorRef, floatingRef, side, align, sideOffset, matchWidth, point]);
}

/** Registers a mounted popup with the page-wide overlay stack for as long as it is open. */
export function useOverlayLayer(options: {
  id: string;
  kind: keyof typeof OVERLAY_POLICY;
  open: boolean;
  contentRef: ElementRef;
  anchorRef?: ElementRef;
  initialFocusRef?: ElementRef;
  closeOnEscape?: boolean;
  trapFocus?: boolean;
  lockScroll?: boolean;
  onRequestClose: (reason: OverlayDismissReason) => void;
}): void {
  const { id, kind, open, contentRef, anchorRef, initialFocusRef, closeOnEscape } = options;
  const policy = OVERLAY_POLICY[kind];
  const trapFocus = options.trapFocus ?? policy.trapFocus;
  const lockScroll = options.lockScroll ?? policy.lockScroll;
  const hydrated = useHydrated();
  const onRequestClose = React.useRef(options.onRequestClose);
  useIsomorphicLayoutEffect(() => {
    onRequestClose.current = options.onRequestClose;
  });

  const release = React.useRef<(() => void) | null>(null);
  // Before paint: a popup the user can already see must also react to Escape and hold focus.
  // The layer is released here and not in a cleanup. React puts focus back where it was after the
  // cleanups ran, which would take it from the trigger while the popup is still closing.
  useIsomorphicLayoutEffect(() => {
    const previous = release.current;
    release.current =
      open && hydrated
        ? getOverlayManager().register({
            ...policy,
            id,
            trapFocus,
            lockScroll,
            closeOnEscape,
            contentEl: contentRef.current,
            anchorEl: anchorRef?.current,
            returnFocusEl: anchorRef?.current,
            initialFocusEl: initialFocusRef?.current,
            onRequestClose: (reason) => onRequestClose.current(reason),
          })
        : null;
    // Registering the same id again has already replaced the old layer, so focus stays in the popup.
    previous?.();
  }, [id, policy, open, hydrated, contentRef, anchorRef, initialFocusRef, trapFocus, lockScroll, closeOnEscape]);
  useIsomorphicLayoutEffect(
    () => () => {
      release.current?.();
      release.current = null;
    },
    []
  );
}

/** Keeps an animated dialog mounted until its closing animation has ended. */
export function useDialogPhase(
  contentRef: ElementRef,
  snapshot: DialogSnapshot,
  send: (event: DialogEvent) => void
): void {
  const hydrated = useHydrated();
  useIsomorphicLayoutEffect(() => {
    if (hydrated) finishDialogPhase(contentRef.current, snapshot, send);
  }, [hydrated, contentRef, snapshot.phase, snapshot.transitionId, send]);
}
