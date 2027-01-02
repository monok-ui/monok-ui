/*
 * Keeps a conversation at its end while an answer grows, and lets go as soon as the reader scrolls up.
 * The spring and the rules for letting go come from use-stick-to-bottom (MIT, StackBlitz), see LICENSE-THIRD-PARTY.
 */

export interface FollowScroll {
  /** At the end, or so close that a button to get there has no use. */
  isAtEnd(): boolean;
  subscribe(listener: () => void): () => void;
  /** Goes to the end and follows it from then on. */
  scrollToEnd(behavior?: 'smooth' | 'instant'): void;
  /** Stays where it is, even when text is added. */
  stop(): void;
  destroy(): void;
}

const NEAR = 70;
const FRAME = 1000 / 60;
const DAMPING = 0.7;
const STIFFNESS = 0.05;
const MASS = 1.25;
/** With frames further apart than this, in ms, a spring falls behind a growing answer, and nobody sees it move anyway. */
const SLOW = 100;

export function createFollowScroll(scroller: HTMLElement, content: HTMLElement): FollowScroll {
  const doc = scroller.ownerDocument;
  const win = doc.defaultView!;
  const calm = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const listeners = new Set<() => void>();

  let following = true;
  let atEnd = true;
  let pressed = false;
  let last = scroller.scrollTop;
  let frame = 0;
  let tick = 0;
  let velocity = 0;
  let carried = 0;
  let measured = false;

  const end = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const left = () => end() - scroller.scrollTop;

  const publish = () => {
    const next = following || left() <= NEAR;
    if (next === atEnd) return;
    atEnd = next;
    for (const listener of [...listeners]) listener();
  };

  const place = (top: number) => {
    // `instant` also wins over `scroll-behavior: smooth` of the page.
    if (typeof scroller.scrollTo === 'function') scroller.scrollTo({ top, behavior: 'instant' });
    else scroller.scrollTop = top;
    last = scroller.scrollTop;
  };

  const rest = () => {
    win.cancelAnimationFrame(frame);
    frame = 0;
    tick = 0;
    velocity = 0;
    carried = 0;
  };

  const letGo = () => {
    following = false;
    rest();
    publish();
  };

  /** Moving the text away under a selection would change what is selected. */
  const selecting = () => {
    const selection = pressed ? doc.getSelection() : null;
    return Boolean(selection && !selection.isCollapsed && selection.anchorNode && scroller.contains(selection.anchorNode));
  };

  const step = (now: number) => {
    frame = 0;
    if (!following) return;
    const distance = left();
    if (distance < 1) {
      rest();
      publish();
      return;
    }
    if (!selecting()) {
      const passed = tick ? now - tick : FRAME;
      if (passed > SLOW) {
        velocity = 0;
        carried = 0;
        place(end());
      } else {
        velocity = (DAMPING * velocity + STIFFNESS * distance) / MASS;
        carried += velocity * Math.min(4, passed / FRAME);
        const before = scroller.scrollTop;
        place(Math.min(end(), before + carried));
        if (scroller.scrollTop !== before) carried = 0;
      }
    }
    tick = now;
    frame = win.requestAnimationFrame(step);
  };

  const follow = (behavior: 'smooth' | 'instant') => {
    if (behavior === 'instant' || calm?.matches) {
      rest();
      if (!selecting()) place(end());
    } else if (!frame) {
      frame = win.requestAnimationFrame(step);
    }
    publish();
  };

  const onScroll = () => {
    const top = scroller.scrollTop;
    const before = last;
    last = top;
    // When the content gets shorter the browser moves up by itself, and is at the end then.
    if (top < before && left() > 1) letGo();
    else if (top > before && !following && left() <= NEAR && !selecting()) {
      following = true;
      follow('smooth');
    } else publish();
  };

  const onWheel = (event: WheelEvent) => {
    if (event.deltaY >= 0 || event.ctrlKey || end() === 0) return;
    // A code block that scrolls by itself takes the wheel first.
    for (let at = event.target as Element | null; at && at !== scroller; at = at.parentElement) {
      if (at.scrollTop > 0 && /auto|scroll/.test(win.getComputedStyle(at).overflowY)) return;
    }
    letGo();
  };

  const onPress = () => {
    pressed = true;
  };
  const onRelease = () => {
    pressed = false;
  };

  // An app that tests its pages without a browser has neither this nor `scrollTo`.
  const Observer = win.ResizeObserver as typeof ResizeObserver | undefined;
  const sizes = Observer && new Observer(() => {
    const first = !measured;
    measured = true;
    if (following) follow(first ? 'instant' : 'smooth');
    else publish();
  });

  scroller.addEventListener('scroll', onScroll, { passive: true });
  scroller.addEventListener('wheel', onWheel, { passive: true });
  doc.addEventListener('pointerdown', onPress, true);
  doc.addEventListener('pointerup', onRelease, true);
  doc.addEventListener('pointercancel', onRelease, true);
  sizes?.observe(content);
  // A composer that grows takes room from the conversation.
  sizes?.observe(scroller);

  return {
    isAtEnd: () => atEnd,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    scrollToEnd(behavior = 'smooth') {
      following = true;
      follow(behavior);
    },
    stop: letGo,
    destroy() {
      rest();
      sizes?.disconnect();
      listeners.clear();
      scroller.removeEventListener('scroll', onScroll);
      scroller.removeEventListener('wheel', onWheel);
      doc.removeEventListener('pointerdown', onPress, true);
      doc.removeEventListener('pointerup', onRelease, true);
      doc.removeEventListener('pointercancel', onRelease, true);
    },
  };
}
