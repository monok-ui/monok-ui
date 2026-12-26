import { computeFloatingPosition, type FloatingAlign, type FloatingSide } from '@monok-ui/core';

const VIEWPORT_PADDING = 8;
const MIN_POPUP_HEIGHT = 96;

/** Inline style every positioned popup starts from; `bindFloating` then writes `left` and `top`. */
export const FLOATING_STYLE = {
  position: 'fixed',
  top: '0px',
  left: '0px',
  right: 'auto',
  bottom: 'auto',
} as const;

export interface FloatingOptions {
  anchor: HTMLElement;
  floating: HTMLElement;
  side: FloatingSide;
  align: FloatingAlign;
  sideOffset: number;
  /** Makes the popup at least as wide as its anchor. */
  matchWidth?: boolean;
  /** Opens at this place on the screen, such as the pointer, instead of next to the anchor. */
  point?: FloatingPoint;
}

export interface FloatingPoint {
  x: number;
  y: number;
}

function isAnchorVisible(anchor: HTMLElement, rect: DOMRect, width: number, height: number): boolean {
  const { body } = anchor.ownerDocument;
  let top = 0;
  let left = 0;
  let bottom = height;
  let right = width;
  for (let el = anchor.parentElement; el && el !== body; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (overflowX === 'visible' && overflowY === 'visible') continue;
    const clip = el.getBoundingClientRect();
    top = Math.max(top, clip.top);
    left = Math.max(left, clip.left);
    bottom = Math.min(bottom, clip.bottom);
    right = Math.min(right, clip.right);
  }
  return rect.bottom > top && rect.top < bottom && rect.right > left && rect.left < right;
}

/**
 * Keeps a fixed-position popup attached to its anchor: flips to the other side when space runs out,
 * shifts to stay on screen, limits its height, and follows scrolling and resizing.
 * Returns the function that stops it.
 *
 * It writes the position itself. An adapter that writes `FLOATING_STYLE` on every render would move
 * the popup back to the corner of the screen.
 */
export function bindFloating(options: FloatingOptions): () => void {
  const { anchor, floating, side, align, sideOffset, matchWidth = false, point } = options;
  const root = anchor.ownerDocument.documentElement;

  const update = () => {
    const rect = point ? new DOMRect(point.x, point.y, 0, 0) : anchor.getBoundingClientRect();
    const width = root.clientWidth || window.innerWidth;
    const height = root.clientHeight || window.innerHeight;
    const vertical = side === 'top' || side === 'bottom';
    const space = vertical
      ? Math.max(rect.top, height - rect.bottom) - sideOffset - VIEWPORT_PADDING
      : height - VIEWPORT_PADDING * 2;
    floating.style.setProperty(
      '--mk-available-height',
      `${Math.floor(Math.max(space, MIN_POPUP_HEIGHT))}px`
    );
    if (matchWidth) floating.style.minWidth = `${Math.round(rect.width)}px`;

    const size = { width: floating.offsetWidth, height: floating.offsetHeight };
    const position = computeFloatingPosition({
      anchor: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
      floating: size,
      viewport: { width, height },
      side,
      align,
      sideOffset,
      collisionPadding: VIEWPORT_PADDING,
      rtl: getComputedStyle(anchor).direction === 'rtl',
    });
    floating.style.left = `${Math.round(position.x)}px`;
    floating.style.top = `${Math.round(position.y)}px`;
    // It grows from the middle of its anchor, or from the point where the user pressed.
    const from = (center: number, start: number, length: number) =>
      `${Math.round(Math.min(Math.max(center - start, 0), length))}px`;
    floating.style.transformOrigin = `${from(rect.left + rect.width / 2, position.x, size.width)} ${from(
      rect.top + rect.height / 2,
      position.y,
      size.height
    )}`;
    floating.setAttribute('data-side', position.side);
    floating.toggleAttribute(
      'data-anchor-hidden',
      !point && !isAnchorVisible(anchor, rect, width, height)
    );
  };

  Object.assign(floating.style, FLOATING_STYLE);
  update();
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update);
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
  observer?.observe(anchor);
  observer?.observe(floating);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    observer?.disconnect();
  };
}

/** Scrolls only the list itself, never the page behind it. */
export function scrollItemIntoList(list: HTMLElement | null, item: HTMLElement | null): void {
  if (!list || !item) return;
  const listRect = list.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();
  // While the list is still growing, what is measured is smaller than what is scrolled.
  const scale = listRect.height / list.offsetHeight || 1;
  if (itemRect.top < listRect.top) list.scrollTop -= (listRect.top - itemRect.top) / scale + 4;
  else if (itemRect.bottom > listRect.bottom) list.scrollTop += (itemRect.bottom - listRect.bottom) / scale + 4;
}
