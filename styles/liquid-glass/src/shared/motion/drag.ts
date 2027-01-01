/** A finger, pen or mouse on an element, in the element's own pixels. */
import { mouseShare, type Point } from './flex.js';

export const byMouse = (event: PointerEvent): boolean => event.pointerType === 'mouse';
/** How much a pull gives. */
export const pullOf = (event: PointerEvent): number => (byMouse(event) ? mouseShare : 1);
export const readsLeft = (element: Element): boolean => getComputedStyle(element).direction === 'rtl';

/** A finger that has rested this long keeps the control: the page no longer scrolls with it. */
const rest = 150;

export interface Drag {
  move(at: Point, event: PointerEvent): void;
  up(at: Point, cancelled: boolean): void;
}

/** Turns the pointer into the element's own pixels, from where the element is now. */
export function localOf(element: HTMLElement): (event: PointerEvent) => Point {
  // Measured once: the element gives under the finger, the finger's path should not.
  const rect = element.getBoundingClientRect();
  const scale = rect.width / element.offsetWidth || 1;
  return ({ clientX, clientY }) => ({ x: (clientX - rect.x) / scale, y: (clientY - rect.y) / scale });
}

/** Follows a pointer that is down, wherever it goes, until it is up. Returns what lets go of it. */
export function follow(down: PointerEvent, element: HTMLElement, drag: Drag): () => void {
  const toLocal = localOf(element);
  const abort = new AbortController();
  const { signal } = abort;
  const view = element.ownerDocument.defaultView!;
  view.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId !== down.pointerId) return;
      if (event.buttons !== 0) return drag.move(toLocal(event), event);
      // It was let go where the page could not see it, such as outside the window.
      abort.abort();
      drag.up(toLocal(event), true);
    },
    { signal, passive: true }
  );
  for (const type of ['pointerup', 'pointercancel'] as const)
    view.addEventListener(
      type,
      (event) => {
        if (event.pointerId !== down.pointerId) return;
        abort.abort();
        drag.up(toLocal(event), type === 'pointercancel');
      },
      { signal }
    );
  element.addEventListener(
    'touchmove',
    (event) => event.cancelable && event.timeStamp - down.timeStamp > rest && event.preventDefault(),
    { signal, passive: false }
  );
  return () => abort.abort();
}

/** Takes the click that the browser makes of a press which has been answered already. */
export function swallowClick(view: Window): void {
  const abort = new AbortController();
  const end = () => abort.abort();
  const options = { capture: true, signal: abort.signal };
  view.addEventListener(
    'click',
    (event) => {
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      end();
    },
    options
  );
  view.addEventListener('pointerdown', end, options);
  view.addEventListener('keydown', end, options);
}
