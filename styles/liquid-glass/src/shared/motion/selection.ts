/**
 * The selection of a segmented control or a tab bar. It lifts under the finger, is dragged to another
 * item, and is let go there. It is drawn by the list's `::before`, so no element is added.
 */
import { clear, drive } from './bend.js';
import { follow, pullOf, swallowClick } from './drag.js';
import { Lift } from './lift.js';
import { animate, type Step } from './loop.js';
import { band, clamp, Spring } from './spring.js';

const slop = 4;
const names = ['x', 'y', 'width', 'height'] as const;

export interface SelectionKind {
  readonly items: string;
  readonly selected: string;
  /** How much larger it is while lifted, on a list of this height. */
  grows(height: number): readonly [number, number];
}

interface Item {
  readonly element: HTMLElement;
  readonly left: number;
  readonly width: number;
}

interface Motion {
  readonly x: Spring;
  readonly width: Spring;
  readonly lift: Lift;
  held: boolean;
  items: Item[];
  /** Where the selection is between the edges of the list. */
  top: number;
  height: number;
  target: number;
  step: Step;
  undrive: (() => void) | undefined;
}
const all = new WeakMap<HTMLElement, Motion>();

const centreOf = (item: Item | undefined) => (item ? item.left + item.width / 2 : 0);

function motionOf(list: HTMLElement, kind: SelectionKind): Motion {
  const known = all.get(list);
  if (known) return known;
  const motion: Motion = {
    x: new Spring(0, [0.4, 0.85]),
    width: new Spring(0, [0.25, 1]),
    lift: new Lift('selection'),
    held: false,
    items: [],
    top: 0,
    height: 0,
    target: -1,
    undrive: undefined,
    step: (dt) => {
      const { x, width, lift, items } = motion;
      if (!motion.held) {
        // The app may choose another item than the one that was tapped.
        const at = items.findIndex(({ element }) => element.matches(kind.selected));
        if (at >= 0 && at !== motion.target) {
          motion.target = at;
          x.to(centreOf(items[at]), [0.4, 0.85]);
          width.to(items[at]!.width);
        }
      }
      const moving = [x.step(dt, 0.01), width.step(dt, 0.01)].includes(true);
      const [growX, growY] = kind.grows(list.offsetHeight);
      lift.place(
        { x: x.value, y: motion.top + motion.height / 2 },
        [width.value, motion.height],
        [width.value + growX, motion.height + growY]
      );
      const lifting = lift.step(dt);
      const { box } = lift;
      for (const name of names) list.style.setProperty(`--mk-glass-selection-${name}`, `${box[name]}px`);
      list.toggleAttribute('data-mk-lifted', lift.clear);
      for (const { element, left, width } of items)
        element.toggleAttribute('data-mk-under', lift.clear && x.value >= left && x.value < left + width);
      if (moving || lifting || motion.held) return true;
      clear(list, ...names.map((name) => `--mk-glass-selection-${name}`));
      motion.undrive?.();
      motion.undrive = undefined;
      return false;
    },
  };
  all.set(list, motion);
  return motion;
}

export function holdSelection(event: PointerEvent, list: HTMLElement, pressed: HTMLElement, kind: SelectionKind): void {
  const elements = [...list.querySelectorAll<HTMLElement>(kind.items)];
  const start = elements.indexOf(pressed);
  const selected = elements.findIndex((element) => element.matches(kind.selected));
  if (start < 0 || selected < 0) return;
  const motion = motionOf(list, kind);
  motion.items = elements.map((element) => ({ element, left: element.offsetLeft, width: element.offsetWidth }));
  motion.top = elements[selected]!.offsetTop;
  motion.height = elements[selected]!.offsetHeight;
  const { items, lift, width, x } = motion;
  const go = (index: number, timing: readonly [number, number] = [0.4, 0.85]) => {
    motion.target = index;
    x.to(centreOf(items[index]), timing);
    width.to(items[index]!.width);
    animate(motion.step);
  };
  if (!motion.undrive) {
    x.jump(centreOf(items[selected]));
    width.jump(items[selected]!.width);
    motion.target = selected;
    motion.undrive = drive(list);
  }
  const usable = (index: number) => !items[index]?.element.matches(':disabled, [aria-disabled="true"]');
  const dragged = start === selected;
  let over = start;
  let from: number | undefined;
  let moved = false;
  if (dragged) {
    motion.held = true;
    lift.lift();
  }
  animate(motion.step);
  follow(event, list, {
    move: (at, move) => {
      if (!dragged) return;
      from ??= at.x;
      if (Math.abs(at.x - from) >= slop) moved = true;
      if (!moved) return;
      const wanted = centreOf(items[selected]) + at.x - from;
      const inside = clamp(wanted, centreOf(items[0]), centreOf(items.at(-1)));
      let next = over;
      for (const index of items.keys())
        if (usable(index) && Math.abs(centreOf(items[index]) - wanted) < Math.abs(centreOf(items[next]) - wanted)) next = index;
      over = next;
      x.to(inside + band(wanted - inside, pullOf(move)), [0.2, 0.85]);
      width.to(items[over]!.width);
      animate(motion.step);
    },
    up: (_, cancelled) => {
      motion.held = false;
      if (dragged && moved) {
        go(cancelled ? selected : over);
        if (!cancelled) {
          swallowClick(window);
          if (over !== selected) {
            items[over]!.element.focus({ preventScroll: true });
            items[over]!.element.click();
          }
        }
      } else if (!dragged && !cancelled) lift.lift();
      lift.lower();
      animate(motion.step);
    },
  });
}
