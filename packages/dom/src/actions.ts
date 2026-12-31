/**
 * Browser markup, gesture logic, and accessibility contracts for action components
 * (Chip, SwipeActions, ActionSheet). Pure and SSR-safe: no top-level `window`/`document` reads.
 */
import { isImeComposing, type DomPartProps } from './normalize.js';
import { SWIPE_ACTION_SIZE, SWIPE_ACTION_GAP, SWIPE_ACTION_PADDING, SWIPE_FULL_RATIO, SWIPE_VELOCITY_OPEN, SWIPE_VELOCITY_CLOSE, SWIPE_RESISTANCE_POWER, swipeSideWidth } from '@monok-ui/core';

export {
  SWIPE_ACTION_SIZE,
  SWIPE_ACTION_GAP,
  SWIPE_ACTION_PADDING,
  SWIPE_FULL_RATIO,
  SWIPE_VELOCITY_OPEN,
  SWIPE_VELOCITY_CLOSE,
  SWIPE_RESISTANCE_POWER,
  swipeSideWidth,
  applySwipeResistance,
} from '@monok-ui/core';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* Chip */

export interface ChipView {
  selected?: boolean;
  disabled?: boolean;
  hasIcon?: boolean;
  interactive?: boolean;
  removable?: boolean;
  removeLabel?: string;
  onToggle?: () => void;
  onRemove?: () => void;
}

export interface ChipParts {
  root: DomPartProps;
  trigger: DomPartProps;
  icon: DomPartProps;
  label: DomPartProps;
  remove: DomPartProps;
}

export function connectChip(view: ChipView): ChipParts {
  const disabled = Boolean(view.disabled);
  const selected = Boolean(view.selected);
  const interactive = Boolean(view.interactive);
  const removable = Boolean(view.removable);

  const handleDeleteKey = (event: KeyboardEvent) => {
    if (disabled || !removable || !view.onRemove) return;
    if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      event.stopPropagation();
      view.onRemove();
    }
  };

  return {
    root: {
      attrs: {
        'data-scope': 'chip',
        'data-part': 'root',
        'data-selected': flag(selected),
        'data-disabled': flag(disabled),
        'data-interactive': flag(interactive),
        'data-removable': flag(removable),
        'data-has-icon': flag(view.hasIcon),
        tabindex: !interactive && removable && !disabled ? 0 : undefined,
      },
      events: !interactive && removable ? { keydown: handleDeleteKey } : undefined,
    },
    trigger: {
      attrs: {
        type: interactive ? 'button' : undefined,
        disabled: interactive ? disabled : undefined,
        'aria-pressed': interactive ? (selected ? 'true' : 'false') : undefined,
        'data-scope': 'chip',
        'data-part': 'trigger',
        'data-selected': flag(selected),
        'data-disabled': flag(disabled),
      },
      events: interactive
        ? {
            click: () => {
              if (!disabled) view.onToggle?.();
            },
            keydown: handleDeleteKey,
          }
        : undefined,
    },
    icon: part('chip', 'icon', { 'aria-hidden': 'true' }),
    label: part('chip', 'label'),
    remove: {
      attrs: {
        type: 'button',
        disabled,
        'aria-label': view.removeLabel,
        'data-scope': 'chip',
        'data-part': 'remove',
        'data-disabled': flag(disabled),
      },
      events: {
        click: (event: MouseEvent) => {
          event.stopPropagation();
          if (!disabled) view.onRemove?.();
        },
        keydown: handleDeleteKey,
      },
    },
  };
}

/* SwipeActions */

export type SwipeActionsSide = 'leading' | 'trailing';
export type SwipeActionsOpen = SwipeActionsSide | null;

export interface SwipeActionRef {
  /** Identifies the action. */
  id: string;
  /** Text of the action, or its name when it has an icon. */
  label: string;
  /** Colors the action as a warning. */
  destructive?: boolean;
  /** Called when the action is chosen, or when a full swipe runs it. */
  onAction: () => void;
}

const openByList = new WeakMap<Element, () => void>();

function listScopeFor(el: HTMLElement): Element {
  return (
    el.closest('[data-swipe-list], [role="list"], ul, ol') ??
    el.ownerDocument.documentElement
  );
}

export interface SwipeActionsView {
  leading: readonly SwipeActionRef[];
  trailing: readonly SwipeActionRef[];
  open: SwipeActionsOpen;
  fullSwipe: boolean;
}

export interface SwipeActionsParts {
  root: DomPartProps;
  content: DomPartProps;
  leadingActions: DomPartProps;
  trailingActions: DomPartProps;
  getAction: (action: SwipeActionRef, side: SwipeActionsSide, index: number) => DomPartProps;
}

export function createSwipeActionsControl(config: {
  onOpenChange: (next: SwipeActionsOpen) => void;
}) {
  let rootEl: HTMLElement | null = null;
  let contentEl: HTMLElement | null = null;
  let leadingEl: HTMLElement | null = null;
  let trailingEl: HTMLElement | null = null;
  let view: SwipeActionsView = { leading: [], trailing: [], open: null, fullSwipe: true };

  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let baseLogicalOffset = 0;
  let axis: 'pending' | 'horizontal' | 'vertical' = 'pending';
  let dragging = false;
  let moved = false;
  let armedSide: SwipeActionsSide | null = null;
  let lastLogicalOffset = 0;
  let samples: Array<{ x: number; t: number }> = [];
  let suppressClick = false;
  let stopOutsideListener = () => {};
  let registeredScope: Element | null = null;

  // Rendering on a server has no window, and no direction to read yet.
  const isRtl = () => rootEl?.ownerDocument.defaultView?.getComputedStyle?.(rootEl).direction === 'rtl';

  const sideWidth = (side: SwipeActionsSide): number => {
    const items = side === 'leading' ? view.leading : view.trailing;
    if (items.length === 0) return 0;
    const el = side === 'leading' ? leadingEl : trailingEl;
    return el && el.offsetWidth > 0 ? el.offsetWidth : swipeSideWidth(items.length);
  };

  const applyButtonScales = (side: SwipeActionsSide, revealed: number, fullArmed: boolean) => {
    const el = side === 'leading' ? leadingEl : trailingEl;
    if (!el) return;
    const buttons = el.querySelectorAll<HTMLButtonElement>('[data-part="action"]');
    const count = buttons.length;
    if (count === 0) return;
    const outerIndex = side === 'leading' ? 0 : count - 1;
    buttons.forEach((btn, idx) => {
      const orderFromEdge = side === 'leading' ? count - 1 - idx : idx;
      const startPos = SWIPE_ACTION_PADDING + orderFromEdge * (SWIPE_ACTION_SIZE + SWIPE_ACTION_GAP);
      const rawProgress = (revealed - startPos) / SWIPE_ACTION_SIZE;
      const progress = clamp(rawProgress, 0, 1);
      const scale = fullArmed && idx === outerIndex ? 1.08 : progress;
      btn.style.transform = `scale(${scale})`;
      btn.style.opacity = String(clamp(progress * 1.4, 0, 1));
      if (fullArmed && idx === outerIndex) {
        btn.setAttribute('data-full-swipe', 'true');
      } else {
        btn.removeAttribute('data-full-swipe');
      }
    });
  };

  const applyOffset = (logicalOffset: number, immediate: boolean) => {
    if (!contentEl) return;
    const signedDir = isRtl() ? -1 : 1;
    contentEl.style.transition = immediate ? 'none' : '';
    contentEl.style.transform =
      logicalOffset === 0 ? '' : `translate3d(${logicalOffset * signedDir}px, 0, 0)`;

    const leadingReveal = Math.max(0, logicalOffset);
    const trailingReveal = Math.max(0, -logicalOffset);
    applyButtonScales('leading', leadingReveal, armedSide === 'leading');
    applyButtonScales('trailing', trailingReveal, armedSide === 'trailing');
  };

  const resetActionInlineStyles = (side: SwipeActionsSide) => {
    const el = side === 'leading' ? leadingEl : trailingEl;
    if (!el) return;
    const buttons = el.querySelectorAll<HTMLButtonElement>('[data-part="action"]');
    buttons.forEach((btn) => {
      btn.style.transform = '';
      btn.style.opacity = '';
      btn.style.transition = '';
      btn.removeAttribute('data-full-swipe');
    });
  };

  const unregisterOpen = () => {
    stopOutsideListener();
    if (registeredScope && openByList.get(registeredScope) === closeSelf) {
      openByList.delete(registeredScope);
    }
    registeredScope = null;
  };

  const closeSelf = () => {
    if (view.open !== null) {
      config.onOpenChange(null);
    }
  };

  const registerOpen = () => {
    if (!rootEl) return;
    const scope = listScopeFor(rootEl);
    const previous = openByList.get(scope);
    if (previous && previous !== closeSelf) {
      previous();
    }
    openByList.set(scope, closeSelf);
    registeredScope = scope;

    stopOutsideListener();
    const doc = rootEl.ownerDocument;
    const onDocPointerDown = (event: PointerEvent) => {
      if (!rootEl) return;
      const target = event.target as Node | null;
      if (target && rootEl.contains(target)) return;
      closeSelf();
    };
    doc.addEventListener('pointerdown', onDocPointerDown, true);
    stopOutsideListener = () => {
      doc.removeEventListener('pointerdown', onDocPointerDown, true);
      stopOutsideListener = () => {};
    };
  };

  const syncVisualFromState = () => {
    armedSide = null;
    if (!contentEl) return;
    contentEl.style.transition = '';
    const leadingW = sideWidth('leading');
    const trailingW = sideWidth('trailing');
    const signedDir = isRtl() ? -1 : 1;
    if (view.open === 'leading' && leadingW > 0) {
      contentEl.style.transform = `translate3d(${leadingW * signedDir}px, 0, 0)`;
    } else if (view.open === 'trailing' && trailingW > 0) {
      contentEl.style.transform = `translate3d(${-trailingW * signedDir}px, 0, 0)`;
    } else {
      contentEl.style.transform = '';
    }
    resetActionInlineStyles('leading');
    resetActionInlineStyles('trailing');

    if (view.open !== null) {
      registerOpen();
    } else {
      unregisterOpen();
    }
  };

  const setOpen = (next: SwipeActionsOpen) => {
    if (next === view.open) {
      syncVisualFromState();
      return;
    }
    if (next !== null && rootEl) {
      const scope = listScopeFor(rootEl);
      const previous = openByList.get(scope);
      if (previous && previous !== closeSelf) {
        previous();
      }
    }
    config.onOpenChange(next);
  };

  const computeVelocity = (now: number): number => {
    const cutoff = now - 100;
    const recent = samples.filter((s) => s.t >= cutoff);
    if (recent.length < 2) return 0;
    const first = recent[0]!;
    const last = recent[recent.length - 1]!;
    const dt = last.t - first.t;
    if (dt <= 0) return 0;
    return ((last.x - first.x) / dt) * 1000;
  };

  const setButtonTransitions = (immediate: boolean) => {
    [leadingEl, trailingEl].forEach((el) => {
      if (!el) return;
      el.querySelectorAll<HTMLButtonElement>('[data-part="action"]').forEach((btn) => {
        btn.style.transition = immediate ? 'none' : '';
      });
    });
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || !rootEl || !contentEl) return;
    if ((event.target as Element | null)?.closest('[data-scope="swipe-actions"][data-part="action"]')) {
      return;
    }
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    axis = 'pending';
    dragging = false;
    moved = false;
    armedSide = null;
    suppressClick = false;
    const leadingW = sideWidth('leading');
    const trailingW = sideWidth('trailing');
    baseLogicalOffset =
      view.open === 'leading' ? leadingW : view.open === 'trailing' ? -trailingW : 0;
    lastLogicalOffset = baseLogicalOffset;
    samples = [{ x: baseLogicalOffset, t: event.timeStamp }];
  };

  const onPointerMove = (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId || !rootEl || !contentEl) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (axis === 'pending') {
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        axis = 'vertical';
        pointerId = null;
        return;
      }
      axis = 'horizontal';
      dragging = true;
      moved = true;
      rootEl.setAttribute('data-dragging', 'true');
      setButtonTransitions(true);
      try {
        contentEl.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events in some browsers may not allow capture.
      }
    }

    if (!dragging) return;

    const signedDir = isRtl() ? -1 : 1;
    const logicalDx = dx * signedDir;
    let raw = baseLogicalOffset + logicalDx;
    const leadingW = sideWidth('leading');
    const trailingW = sideWidth('trailing');

    if (leadingW === 0 && raw > 0) raw = 0;
    if (trailingW === 0 && raw < 0) raw = 0;

    let offset = raw;
    if (raw > leadingW && leadingW > 0) {
      offset = leadingW + Math.pow(raw - leadingW, SWIPE_RESISTANCE_POWER);
    } else if (raw < -trailingW && trailingW > 0) {
      offset = -trailingW - Math.pow(-raw - trailingW, SWIPE_RESISTANCE_POWER);
    }

    const rowWidth = rootEl.offsetWidth || 320;
    const fullThreshold = rowWidth * SWIPE_FULL_RATIO;
    if (view.fullSwipe && raw >= fullThreshold && view.leading.length > 0) {
      armedSide = 'leading';
    } else if (view.fullSwipe && raw <= -fullThreshold && view.trailing.length > 0) {
      armedSide = 'trailing';
    } else {
      armedSide = null;
    }

    lastLogicalOffset = offset;
    samples.push({ x: raw, t: event.timeStamp });
    if (samples.length > 8) samples.shift();

    if (event.cancelable) event.preventDefault();
    applyOffset(offset, true);
  };

  const finishPointer = (event: PointerEvent, cancelled: boolean) => {
    if (pointerId === null || event.pointerId !== pointerId || !rootEl || !contentEl) return;
    const wasDragging = dragging;
    const activeArmed = armedSide;
    pointerId = null;
    dragging = false;
    axis = 'pending';
    armedSide = null;
    rootEl.removeAttribute('data-dragging');

    if (!wasDragging) return;
    suppressClick = moved;
    // The click of this drag comes at once. A later one, such as from the keyboard, is meant.
    setTimeout(() => (suppressClick = false), 0);

    setButtonTransitions(false);
    const velocity = computeVelocity(event.timeStamp);
    const leadingW = sideWidth('leading');
    const trailingW = sideWidth('trailing');

    if (cancelled) {
      syncVisualFromState();
      return;
    }

    if (activeArmed === 'leading' && view.leading.length > 0) {
      const outermost = view.leading[0]!;
      setOpen(null);
      syncVisualFromState();
      outermost.onAction();
      return;
    }
    if (activeArmed === 'trailing' && view.trailing.length > 0) {
      const outermost = view.trailing[view.trailing.length - 1]!;
      setOpen(null);
      syncVisualFromState();
      outermost.onAction();
      return;
    }

    let next: SwipeActionsOpen = null;
    if (lastLogicalOffset > 0 && leadingW > 0) {
      if (velocity > SWIPE_VELOCITY_OPEN) next = 'leading';
      else if (velocity < -SWIPE_VELOCITY_CLOSE) next = null;
      else if (lastLogicalOffset > leadingW / 2) next = 'leading';
    } else if (lastLogicalOffset < 0 && trailingW > 0) {
      if (velocity < -SWIPE_VELOCITY_OPEN) next = 'trailing';
      else if (velocity > SWIPE_VELOCITY_CLOSE) next = null;
      else if (-lastLogicalOffset > trailingW / 2) next = 'trailing';
    }

    if (next !== view.open) {
      setOpen(next);
    }
    // Re-sync in case controlled parent kept same value or state updated asynchronously.
    contentEl.style.transition = '';
    const signedDir = isRtl() ? -1 : 1;
    if (next === 'leading' && leadingW > 0) {
      contentEl.style.transform = `translate3d(${leadingW * signedDir}px, 0, 0)`;
    } else if (next === 'trailing' && trailingW > 0) {
      contentEl.style.transform = `translate3d(${-trailingW * signedDir}px, 0, 0)`;
    } else {
      contentEl.style.transform = '';
    }
    resetActionInlineStyles('leading');
    resetActionInlineStyles('trailing');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event)) return;
    if (event.key === 'Escape' && view.open !== null) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(null);
      contentEl?.focus?.();
    }
  };

  return {
    setElements(elements: {
      root: HTMLElement | null;
      content: HTMLElement | null;
      leading: HTMLElement | null;
      trailing: HTMLElement | null;
    }) {
      rootEl = elements.root;
      contentEl = elements.content;
      leadingEl = elements.leading;
      trailingEl = elements.trailing;
    },
    sync(nextView: SwipeActionsView) {
      view = nextView;
      if (!dragging) syncVisualFromState();
    },
    destroy() {
      unregisterOpen();
    },
    connect(nextView: SwipeActionsView): SwipeActionsParts {
      view = nextView;
      return {
        root: {
          attrs: {
            'data-scope': 'swipe-actions',
            'data-part': 'root',
            'data-open': view.open ?? undefined,
          },
          events: {
            keydown: onKeyDown,
          },
        },
        content: {
          attrs: {
            'data-scope': 'swipe-actions',
            'data-part': 'content',
            'data-open': view.open ?? undefined,
          },
          events: {
            pointerdown: onPointerDown,
            pointermove: onPointerMove,
            pointerup: (event: PointerEvent) => finishPointer(event, false),
            pointercancel: (event: PointerEvent) => finishPointer(event, true),
            click: (event: MouseEvent) => {
              if (suppressClick) {
                suppressClick = false;
                event.preventDefault();
                event.stopPropagation();
              }
            },
          },
        },
        leadingActions: part('swipe-actions', 'actions', {
          'data-side': 'leading',
          'data-open': flag(view.open === 'leading'),
        }),
        trailingActions: part('swipe-actions', 'actions', {
          'data-side': 'trailing',
          'data-open': flag(view.open === 'trailing'),
        }),
        getAction(action, side) {
          return {
            attrs: {
              type: 'button',
              'data-scope': 'swipe-actions',
              'data-part': 'action',
              'data-side': side,
              'data-action-id': action.id,
              'data-destructive': flag(action.destructive),
            },
            events: {
              focus: () => {
                if (view.open !== side) setOpen(side);
              },
              click: (event: MouseEvent) => {
                event.stopPropagation();
                action.onAction();
                setOpen(null);
              },
            },
          };
        },
      };
    },
  };
}

/* ActionSheet */

export interface ActionSheetItemRef {
  /** Identifies the action. */
  id: string;
  /** Text of the action. */
  label: string;
  /** Colors the action as a warning. */
  destructive?: boolean;
  /** Shows the action, but it cannot be chosen. */
  disabled?: boolean;
  /** Called when the action is chosen. */
  onSelect?: () => void;
}

export interface ActionSheetView {
  items: readonly ActionSheetItemRef[];
  onSelect?: (id: string) => void;
  onClose: () => void;
}

export interface ActionSheetParts {
  list: DomPartProps;
  getItem: (item: ActionSheetItemRef) => DomPartProps;
  cancel: DomPartProps;
}

export function connectActionSheet(view: ActionSheetView): ActionSheetParts {
  return {
    list: part('action-sheet', 'list'),
    getItem(item) {
      const disabled = Boolean(item.disabled);
      return {
        attrs: {
          type: 'button',
          disabled,
          'data-scope': 'action-sheet',
          'data-part': 'item',
          'data-destructive': flag(item.destructive),
          'data-disabled': flag(disabled),
        },
        events: {
          click: () => {
            if (disabled) return;
            item.onSelect?.();
            view.onSelect?.(item.id);
            view.onClose();
          },
        },
      };
    },
    cancel: {
      attrs: {
        type: 'button',
        'data-scope': 'action-sheet',
        'data-part': 'cancel',
      },
      events: {
        click: () => view.onClose(),
      },
    },
  };
}
