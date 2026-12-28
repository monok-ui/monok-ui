/** A sheet that is dragged by its grabber: to another height, or down until it closes. */
import { normalizeSnapHeight, resolveSheetSnapRelease } from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';

export interface SheetDragOptions {
  /** Heights from low to high, as parts of the screen up to 1, or in pixels. Without any, a drag only closes. */
  detents: readonly number[];
  /** Position in `detents` that is shown. */
  index: number;
  /** Set to false for a sheet that must not close by dragging. */
  dismissible: boolean;
  onIndexChange: (index: number) => void;
  onDismiss: () => void;
}

export interface SheetDrag {
  update(options: SheetDragOptions): void;
  destroy(): void;
}

/** Speed is taken from the last moments of a drag. */
const RECENT = 80;
/** Pulled past its highest or lowest height, the sheet gives less and less. */
const give = (by: number) => Math.sign(by) * 40 * (1 - 1 / ((0.55 * Math.abs(by)) / 40 + 1));

export function connectSheetGrabber(view: { label: string; index: number; count: number }): DomPartProps {
  const resizable = view.count > 1;
  return {
    attrs: {
      'data-scope': 'dialog',
      'data-part': 'grabber',
      // Only a sheet with several heights has something to operate. Closing has its own button.
      role: resizable ? 'slider' : undefined,
      tabindex: resizable ? 0 : undefined,
      'aria-hidden': resizable ? undefined : 'true',
      'aria-label': resizable ? view.label : undefined,
      'aria-orientation': resizable ? 'vertical' : undefined,
      'aria-valuemin': resizable ? 1 : undefined,
      'aria-valuemax': resizable ? view.count : undefined,
      'aria-valuenow': resizable ? view.index + 1 : undefined,
    },
  };
}

export function bindSheetDrag(panel: HTMLElement, initial: SheetDragOptions): SheetDrag {
  let options = initial;
  const view = panel.ownerDocument.defaultView!;
  const abort = new AbortController();
  const { signal } = abort;
  let drag: { id: number; from: number; height: number; moved: boolean; trail: { y: number; at: number }[] } | null = null;

  const heights = () => options.detents.map((point) => normalizeSnapHeight(point, view.innerHeight));
  const rest = () => {
    panel.toggleAttribute('data-detents', options.detents.length > 0);
    const height = heights()[options.index];
    if (height === undefined) panel.style.removeProperty('--mk-sheet-height');
    else panel.style.setProperty('--mk-sheet-height', `${Math.round(height)}px`);
    panel.style.removeProperty('--mk-sheet-drag');
    panel.removeAttribute('data-dragging');
  };

  const follow = (by: number) => {
    const all = heights();
    if (all.length === 0) {
      const down = options.dismissible ? Math.max(0, by) + (by < 0 ? give(by) : 0) : give(by);
      panel.style.setProperty('--mk-sheet-drag', `${down}px`);
      return;
    }
    const wanted = drag!.height - by;
    const [lowest, highest] = [all[0]!, all.at(-1)!];
    const height = wanted > highest ? highest + give(wanted - highest) : Math.max(lowest, wanted);
    const below = Math.max(0, lowest - wanted);
    panel.style.setProperty('--mk-sheet-height', `${height}px`);
    panel.style.setProperty('--mk-sheet-drag', `${options.dismissible ? below : give(below)}px`);
  };

  panel.addEventListener(
    'pointerdown',
    (event) => {
      const onHandle = (event.target as Element).closest('[data-scope="dialog"]:is([data-part="grabber"], [data-part="title"])');
      if (!event.isPrimary || event.button !== 0 || !onHandle || drag) return;
      drag = { id: event.pointerId, from: event.clientY, height: panel.offsetHeight, moved: false, trail: [] };
    },
    { signal }
  );
  view.addEventListener(
    'pointermove',
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const by = event.clientY - drag.from;
      if (!drag.moved && Math.abs(by) < 4) return;
      drag.moved = true;
      panel.setAttribute('data-dragging', '');
      drag.trail = [...drag.trail.filter(({ at }) => event.timeStamp - at < RECENT), { y: event.clientY, at: event.timeStamp }];
      follow(by);
    },
    { signal, passive: true }
  );
  const end = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { from, height, moved, trail } = drag;
    drag = null;
    if (!moved) return;
    const first = trail[0];
    const last = trail.at(-1);
    // A finger that rested before it let go has no speed.
    const fresh = first && last && event.timeStamp - last.at < RECENT && last.at > first.at;
    const result =
      event.type === 'pointercancel'
        ? ({ action: 'snap', index: options.index } as const)
        : resolveSheetSnapRelease({
            snapPoints: options.detents.length > 0 ? heights() : [height],
            activeIndex: Math.max(0, options.index),
            currentOffset: event.clientY - from,
            velocityPxPerMs: fresh ? (last.y - first.y) / (last.at - first.at) : 0,
            containerHeight: view.innerHeight,
            snapToSequentialPoint: true,
            dismissible: options.dismissible,
          });
    if (result.action === 'dismiss') {
      // It leaves from where the finger let go of it.
      panel.removeAttribute('data-dragging');
      options.onDismiss();
      return;
    }
    if (options.detents.length > 0 && result.index !== options.index) options.onIndexChange(result.index);
    rest();
  };
  view.addEventListener('pointerup', end, { signal });
  view.addEventListener('pointercancel', end, { signal });

  panel.addEventListener(
    'keydown',
    (event) => {
      if (isImeComposing(event) || !(event.target as Element).matches('[data-scope="dialog"][data-part="grabber"]')) return;
      const last = options.detents.length - 1;
      const to = { ArrowUp: options.index + 1, ArrowDown: options.index - 1, Home: 0, End: last }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const next = Math.min(last, Math.max(0, to));
      if (next !== options.index) options.onIndexChange(next);
    },
    { signal }
  );
  view.addEventListener('resize', () => !drag && rest(), { signal });

  rest();
  return {
    update(next) {
      options = next;
      if (!drag) rest();
    },
    destroy: () => abort.abort(),
  };
}
