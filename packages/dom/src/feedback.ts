/**
 * Browser markup, gesture logic, and accessibility contracts for feedback components
 * (PageControl, PullToRefresh, Notification). Pure and SSR-safe: no top-level `window`/`document` reads.
 */
import { createPullRefreshMachine, type PullRefreshSnapshot } from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* PageControl */

export const PAGE_CONTROL_MAX_DOTS = 9;

export interface PageControlView {
  count: number;
  page: number;
  label: string;
  valueText: string;
  onPageChange: (next: number) => void;
}

export interface PageControlDotInfo {
  index: number;
  active: boolean;
  edge?: 'small' | 'tiny';
}

export interface PageControlParts {
  root: DomPartProps;
  track: DomPartProps;
  dots: PageControlDotInfo[];
  getDot: (info: PageControlDotInfo) => DomPartProps;
}

export function computePageControlDots(count: number, activePage: number): PageControlDotInfo[] {
  const safeCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  if (safeCount === 0) return [];
  const active = clamp(Math.floor(activePage), 0, safeCount - 1);

  if (safeCount <= PAGE_CONTROL_MAX_DOTS) {
    return Array.from({ length: safeCount }, (_, index) => ({
      index,
      active: index === active,
    }));
  }

  const half = Math.floor(PAGE_CONTROL_MAX_DOTS / 2);
  let start = active - half;
  if (start < 0) start = 0;
  if (start + PAGE_CONTROL_MAX_DOTS > safeCount) start = safeCount - PAGE_CONTROL_MAX_DOTS;
  const end = start + PAGE_CONTROL_MAX_DOTS - 1;

  const dots: PageControlDotInfo[] = [];
  for (let i = start; i <= end; i += 1) {
    let edge: 'small' | 'tiny' | undefined;
    if (start > 0 && i === start) edge = 'tiny';
    else if (start > 0 && i === start + 1) edge = 'small';
    else if (end < safeCount - 1 && i === end) edge = 'tiny';
    else if (end < safeCount - 1 && i === end - 1) edge = 'small';
    dots.push({ index: i, active: i === active, edge });
  }
  return dots;
}

export function createPageControlController(config: {
  onPageChange: (next: number) => void;
}) {
  let rootEl: HTMLElement | null = null;
  let pointerId: number | null = null;
  let startX = 0;
  let dragging = false;
  let lastIndex = -1;
  let view: PageControlView = { count: 0, page: 0, label: '', valueText: '', onPageChange: config.onPageChange };

  const isRtl = () => (rootEl ? getComputedStyle(rootEl).direction === 'rtl' : false);
  const safeCount = () => Math.max(0, Math.floor(Number.isFinite(view.count) ? view.count : 0));
  const safePage = () => {
    const count = safeCount();
    return count === 0 ? 0 : clamp(Math.floor(view.page), 0, count - 1);
  };

  const emitPage = (raw: number) => {
    const count = safeCount();
    if (count <= 0) return;
    const clamped = clamp(raw, 0, count - 1);
    if (clamped !== lastIndex) {
      lastIndex = clamped;
      config.onPageChange(clamped);
    }
  };

  const indexFromClientX = (clientX: number): number => {
    const count = safeCount();
    if (!rootEl || count <= 1) return 0;
    const rect = rootEl.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    let ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    if (isRtl()) ratio = 1 - ratio;
    return Math.round(ratio * (count - 1));
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || !rootEl || safeCount() <= 1) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    dragging = false;
    lastIndex = safePage();
    try {
      rootEl.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events that disallow capture.
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    if (!dragging && Math.abs(event.clientX - startX) > 4) {
      dragging = true;
      rootEl?.setAttribute('data-scrubbing', 'true');
    }
    if (!dragging) return;
    emitPage(indexFromClientX(event.clientX));
  };

  const onPointerUp = (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId || !rootEl) return;
    const wasDragging = dragging;
    pointerId = null;
    dragging = false;
    rootEl.removeAttribute('data-scrubbing');

    if (wasDragging) return;
    const rect = rootEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    let ratio = (event.clientX - rect.left) / rect.width;
    if (isRtl()) ratio = 1 - ratio;
    const current = safePage();
    lastIndex = current;
    emitPage(ratio < 0.5 ? current - 1 : current + 1);
  };

  const onPointerCancel = (event: PointerEvent) => {
    if (pointerId !== event.pointerId) return;
    pointerId = null;
    dragging = false;
    rootEl?.removeAttribute('data-scrubbing');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const count = safeCount();
    if (count <= 0) return;
    const current = safePage();
    const rtl = isRtl();
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = rtl ? current - 1 : current + 1;
    else if (event.key === 'ArrowLeft') next = rtl ? current + 1 : current - 1;
    else if (event.key === 'ArrowUp') next = current + 1;
    else if (event.key === 'ArrowDown') next = current - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next === null) return;
    event.preventDefault();
    const clamped = clamp(next, 0, count - 1);
    if (clamped !== current) config.onPageChange(clamped);
  };

  return {
    setElement(el: HTMLElement | null) {
      rootEl = el;
    },
    connect(nextView: PageControlView): PageControlParts {
      view = nextView;
      const count = safeCount();
      const active = safePage();
      const dots = computePageControlDots(count, active);
      return {
        root: {
          attrs: {
            role: 'slider',
            tabindex: count > 0 ? 0 : -1,
            'aria-label': view.label,
            'aria-valuemin': count > 0 ? 1 : 0,
            'aria-valuemax': count,
            'aria-valuenow': count > 0 ? active + 1 : 0,
            'aria-valuetext': view.valueText,
            'data-scope': 'page-control',
            'data-part': 'root',
          },
          events: {
            keydown: onKeyDown,
            pointerdown: onPointerDown,
            pointermove: onPointerMove,
            pointerup: onPointerUp,
            pointercancel: onPointerCancel,
          },
        },
        track: part('page-control', 'track', { 'aria-hidden': 'true' }),
        dots,
        getDot(info) {
          return part('page-control', 'dot', {
            'data-active': flag(info.active),
            'data-edge': info.edge,
            'data-index': info.index,
          });
        },
      };
    },
  };
}

/* PullToRefresh */

export const PTR_TRIGGER_DISTANCE = 44;
export const PTR_RESISTANCE_POWER = 0.85;
export const PTR_MAX_PULL = 120;

export function applyPullResistance(rawDiff: number): number {
  if (!Number.isFinite(rawDiff) || rawDiff <= 0) return 0;
  return Math.min(PTR_MAX_PULL, Math.pow(rawDiff, PTR_RESISTANCE_POWER));
}

export interface PullToRefreshParts {
  root: DomPartProps;
  refreshButton: DomPartProps;
  indicator: DomPartProps;
  content: DomPartProps;
  announcement: DomPartProps;
}

export function createPullToRefreshControl(config: {
  onRefresh: () => void | Promise<void>;
  onSnapshot: (snapshot: PullRefreshSnapshot) => void;
}) {
  // Reuse the core pull-refresh machine with damping=1 so we supply power-0.85 resistance directly.
  const machine = createPullRefreshMachine({
    thresholdPx: PTR_TRIGGER_DISTANCE,
    maxPullPx: PTR_MAX_PULL,
    damping: 1,
    onRefresh: () => {
      void runRefresh();
    },
  });

  let rootEl: HTMLElement | null = null;
  let contentEl: HTMLElement | null = null;
  let indicatorEl: HTMLElement | null = null;
  let disabled = false;
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let axis: 'pending' | 'vertical' | 'horizontal' = 'pending';
  let pulling = false;
  let refreshSeq = 0;
  let unmounted = false;

  const syncInlineStyles = (snapshot: PullRefreshSnapshot, immediate: boolean) => {
    if (contentEl) {
      contentEl.style.transition = immediate ? 'none' : '';
      contentEl.style.transform =
        snapshot.distancePx > 0 ? `translate3d(0, ${snapshot.distancePx}px, 0)` : '';
    }
    if (indicatorEl) {
      indicatorEl.style.setProperty('--mk-ptr-progress', String(snapshot.progress));
      indicatorEl.setAttribute('data-phase', snapshot.phase);
    }
  };

  const handleSnapshot = (snapshot: PullRefreshSnapshot) => {
    if (!unmounted) {
      syncInlineStyles(snapshot, pulling);
      config.onSnapshot(snapshot);
    }
  };
  let unsubscribe = machine.subscribe(handleSnapshot);

  const runRefresh = async () => {
    const seq = ++refreshSeq;
    try {
      await config.onRefresh();
    } finally {
      if (!unmounted && seq === refreshSeq) {
        machine.send({ type: 'RESOLVE' });
        machine.send({ type: 'RESET' });
      }
    }
  };

  const triggerByButton = () => {
    if (disabled || machine.getSnapshot().refreshing) return;
    machine.send({ type: 'PULL', rawDistancePx: PTR_TRIGGER_DISTANCE });
    machine.send({ type: 'RELEASE' });
  };

  const getScrollTop = (): number => {
    if (!rootEl) return 0;
    const scroller = rootEl.querySelector<HTMLElement>('[data-scope="pull-to-refresh"][data-part="content"]');
    return Math.max(rootEl.scrollTop, scroller?.scrollTop ?? 0);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (disabled || !event.isPrimary || event.button !== 0 || machine.getSnapshot().refreshing) return;
    if (getScrollTop() > 0) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    axis = 'pending';
    pulling = false;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (disabled || pointerId === null || event.pointerId !== pointerId) return;
    if (machine.getSnapshot().refreshing) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (axis === 'pending') {
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        axis = 'horizontal';
        pointerId = null;
        return;
      }
      if (dy <= 0 || getScrollTop() > 0) {
        axis = 'vertical';
        pointerId = null;
        return;
      }
      axis = 'vertical';
      pulling = true;
      try {
        rootEl?.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events.
      }
    }

    if (!pulling) return;
    if (dy <= 0) {
      pulling = false;
      machine.send({ type: 'RESET' });
      return;
    }

    if (event.cancelable) event.preventDefault();
    const damped = applyPullResistance(dy);
    machine.send({ type: 'PULL', rawDistancePx: damped });
  };

  const finishPointer = (event: PointerEvent, cancelled: boolean) => {
    if (pointerId === null || event.pointerId !== pointerId) return;
    const wasPulling = pulling;
    pointerId = null;
    pulling = false;
    axis = 'pending';
    if (!wasPulling) return;
    if (cancelled) {
      machine.send({ type: 'RESET' });
    } else {
      machine.send({ type: 'RELEASE' });
    }
  };

  /**
   * A touch belongs to the browser as soon as it scrolls. Only this listener can keep it, and only
   * when the finger goes down from the very top.
   */
  let touch: { x: number; y: number; ours: boolean | null } | null = null;
  const onTouchStart = (event: TouchEvent) => {
    const at = event.touches[0];
    const usable = !disabled && event.touches.length === 1 && getScrollTop() <= 0 && !machine.getSnapshot().refreshing;
    touch = usable && at ? { x: at.clientX, y: at.clientY, ours: null } : null;
  };
  const onTouchMove = (event: TouchEvent) => {
    const at = event.touches[0];
    if (!touch || !at) return;
    const [dx, dy] = [at.clientX - touch.x, at.clientY - touch.y];
    if (touch.ours === null && dx === 0 && dy === 0) return;
    touch.ours ??= dy > 0 && dy > Math.abs(dx);
    if (touch.ours && event.cancelable) event.preventDefault();
  };
  let touched: HTMLElement | null = null;
  const listen = (el: HTMLElement | null) => {
    if (el === touched) return;
    touched?.removeEventListener('touchstart', onTouchStart);
    touched?.removeEventListener('touchmove', onTouchMove);
    touched = el;
    el?.addEventListener('touchstart', onTouchStart, { passive: true });
    el?.addEventListener('touchmove', onTouchMove, { passive: false });
  };

  return {
    getSnapshot: () => machine.getSnapshot(),
    setDisabled(next: boolean) {
      disabled = next;
      machine.patchProps({ disabled: next });
    },
    setElements(elements: {
      root: HTMLElement | null;
      content: HTMLElement | null;
      indicator: HTMLElement | null;
    }) {
      rootEl = elements.root;
      contentEl = elements.content;
      indicatorEl = elements.indicator;
      listen(rootEl);
      syncInlineStyles(machine.getSnapshot(), false);
    },
    triggerRefresh: triggerByButton,
    activate() {
      if (!unmounted && !machine.isDestroyed()) return;
      unmounted = false;
      listen(rootEl);
      if (machine.isDestroyed()) {
        machine.revive({
          thresholdPx: PTR_TRIGGER_DISTANCE,
          maxPullPx: PTR_MAX_PULL,
          damping: 1,
          disabled,
          onRefresh: () => {
            void runRefresh();
          },
        });
      }
      unsubscribe = machine.subscribe(handleSnapshot);
    },
    destroy() {
      unmounted = true;
      listen(null);
      refreshSeq += 1;
      unsubscribe();
      machine.destroy();
    },
    connect(snapshot: PullRefreshSnapshot, view: { disabled?: boolean }): PullToRefreshParts {
      return {
        root: {
          attrs: {
            'data-scope': 'pull-to-refresh',
            'data-part': 'root',
            'data-phase': snapshot.phase,
            'data-disabled': flag(view.disabled),
          },
          events: {
            pointerdown: onPointerDown,
            pointermove: onPointerMove,
            pointerup: (event: PointerEvent) => finishPointer(event, false),
            pointercancel: (event: PointerEvent) => finishPointer(event, true),
          },
        },
        refreshButton: {
          attrs: {
            type: 'button',
            disabled: Boolean(view.disabled || snapshot.refreshing),
            'data-scope': 'pull-to-refresh',
            'data-part': 'refresh-button',
          },
          events: {
            click: triggerByButton,
          },
        },
        indicator: part('pull-to-refresh', 'indicator', {
          'data-phase': snapshot.phase,
          'aria-hidden': 'true',
        }),
        content: part('pull-to-refresh', 'content', {
          'data-phase': snapshot.phase,
        }),
        announcement: part('pull-to-refresh', 'announcement', {
          role: 'status',
          'aria-live': 'polite',
          'aria-atomic': 'true',
        }),
      };
    },
  };
}

/* Notification */

export const NOTIFICATION_RESISTANCE_POWER = 0.8;
export const NOTIFICATION_FLICK_MS = 300;
export const NOTIFICATION_FLICK_PX = 10;

export function applyNotificationResistance(dy: number): number {
  return dy > 0 ? Math.pow(dy, NOTIFICATION_RESISTANCE_POWER) : dy;
}

export interface NotificationView {
  open: boolean;
  durationMs: number;
  hasPress?: boolean;
  closeLabel: string;
}

export interface NotificationParts {
  root: DomPartProps;
  body: DomPartProps;
  icon: DomPartProps;
  content: DomPartProps;
  header: DomPartProps;
  title: DomPartProps;
  time: DomPartProps;
  description: DomPartProps;
}

export function createNotificationControl(config: {
  onOpenChange: (open: boolean) => void;
  onPress?: () => void;
}) {
  let rootEl: HTMLElement | null = null;
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let axis: 'pending' | 'vertical' | 'horizontal' = 'pending';
  let dragging = false;
  let moved = false;
  let suppressClick = false;
  let open = false;
  let durationMs = 4000;
  let hovered = false;
  let focused = false;

  let timer: ReturnType<typeof setTimeout> | undefined;
  let timerStartedAt = 0;
  let remainingMs = 0;
  let timerSeq = 0;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const pauseTimer = () => {
    if (timer === undefined) return;
    const elapsed = Date.now() - timerStartedAt;
    remainingMs = Math.max(0, remainingMs - elapsed);
    clearTimer();
  };

  const scheduleTimer = () => {
    clearTimer();
    if (!open || durationMs <= 0 || hovered || focused || dragging) return;
    if (remainingMs <= 0) remainingMs = durationMs;
    const seq = ++timerSeq;
    timerStartedAt = Date.now();
    timer = setTimeout(() => {
      timer = undefined;
      if (seq !== timerSeq || !open || hovered || focused || dragging) return;
      remainingMs = 0;
      config.onOpenChange(false);
    }, remainingMs);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || !rootEl) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    startTime = event.timeStamp;
    axis = 'pending';
    dragging = false;
    moved = false;
    suppressClick = false;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (pointerId === null || event.pointerId !== pointerId || !rootEl) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (axis === 'pending') {
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      if (Math.abs(dy) < Math.abs(dx)) {
        axis = 'horizontal';
        pointerId = null;
        return;
      }
      axis = 'vertical';
      dragging = true;
      moved = true;
      pauseTimer();
      rootEl.style.transition = 'none';
      try {
        rootEl.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events.
      }
    }

    if (!dragging) return;
    if (event.cancelable) event.preventDefault();
    const translateY = applyNotificationResistance(dy);
    rootEl.style.transform = `translate3d(0, ${translateY}px, 0)`;
  };

  const finishPointer = (event: PointerEvent, cancelled: boolean) => {
    if (pointerId === null || event.pointerId !== pointerId || !rootEl) return;
    const wasDragging = dragging;
    pointerId = null;
    dragging = false;
    axis = 'pending';

    if (!wasDragging) return;
    suppressClick = moved;
    const dy = event.clientY - startY;
    const elapsed = event.timeStamp - startTime;
    const height = rootEl.offsetHeight || 64;
    rootEl.style.transition = '';

    const shouldDismiss =
      !cancelled &&
      ((dy < -NOTIFICATION_FLICK_PX && elapsed < NOTIFICATION_FLICK_MS) || -dy >= height / 2);

    if (shouldDismiss) {
      rootEl.style.transform = '';
      clearTimer();
      remainingMs = 0;
      config.onOpenChange(false);
    } else {
      rootEl.style.transform = '';
      scheduleTimer();
    }
  };

  return {
    setElement(el: HTMLElement | null) {
      rootEl = el;
    },
    sync(nextOpen: boolean, nextDurationMs: number) {
      const openedNow = nextOpen && !open;
      const durationChanged = nextDurationMs !== durationMs;
      open = nextOpen;
      durationMs = nextDurationMs;
      if (!open) {
        clearTimer();
        remainingMs = 0;
        hovered = false;
        focused = false;
        dragging = false;
        if (rootEl) {
          rootEl.style.transform = '';
          rootEl.style.transition = '';
        }
        return;
      }
      if (openedNow || durationChanged) {
        remainingMs = durationMs;
        scheduleTimer();
      }
    },
    destroy() {
      timerSeq += 1;
      clearTimer();
    },
    connect(view: NotificationView): NotificationParts {
      const hasPress = Boolean(view.hasPress);
      return {
        root: {
          attrs: {
            role: 'status',
            'aria-live': 'polite',
            'aria-atomic': 'true',
            'data-scope': 'notification',
            'data-part': 'root',
            'data-state': view.open ? 'open' : 'closed',
            'data-pressable': flag(hasPress),
          },
          events: {
            pointerdown: onPointerDown,
            pointermove: onPointerMove,
            pointerup: (event: PointerEvent) => finishPointer(event, false),
            pointercancel: (event: PointerEvent) => finishPointer(event, true),
            pointerenter: (event: PointerEvent) => {
              if (event.pointerType === 'touch') return;
              hovered = true;
              pauseTimer();
            },
            pointerleave: (event: PointerEvent) => {
              if (event.pointerType === 'touch') return;
              hovered = false;
              scheduleTimer();
            },
            focusin: () => {
              focused = true;
              pauseTimer();
            },
            focusout: (event: FocusEvent) => {
              const nextTarget = event.relatedTarget as Node | null;
              if (rootEl && nextTarget && rootEl.contains(nextTarget)) return;
              focused = false;
              scheduleTimer();
            },
          },
        },
        body: {
          attrs: {
            type: hasPress ? 'button' : undefined,
            'data-scope': 'notification',
            'data-part': hasPress ? 'trigger' : 'body',
          },
          events: hasPress
            ? {
                click: (event: MouseEvent) => {
                  if (suppressClick) {
                    suppressClick = false;
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                  }
                  config.onPress?.();
                },
              }
            : undefined,
        },
        icon: part('notification', 'icon', { 'aria-hidden': 'true' }),
        content: part('notification', 'content'),
        header: part('notification', 'header'),
        title: part('notification', 'title'),
        time: part('notification', 'time'),
        description: part('notification', 'description'),
      };
    },
  };
}
