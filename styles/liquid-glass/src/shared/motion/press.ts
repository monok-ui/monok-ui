/** Glass that gives under a finger: it grows, leans towards the finger and lights up under it. */
import { bend, clear, drive } from './bend.js';
import { byMouse, follow, localOf } from './drag.js';
import { Flex } from './flex.js';
import { animate, type Step } from './loop.js';

interface Pressed {
  readonly flex: Flex;
  readonly step: Step;
  undrive: (() => void) | undefined;
}
const all = new WeakMap<HTMLElement, Pressed>();

function light(element: HTMLElement, flex: Flex): void {
  const glow = flex.light;
  if (!glow) return clear(element, '--mk-glass-glow', '--mk-glass-glow-x', '--mk-glass-glow-y', '--mk-glass-glow-size');
  const { style } = element;
  style.setProperty('--mk-glass-glow', String(Math.min(1, Math.max(glow.amount, glow.fill))));
  style.setProperty('--mk-glass-glow-x', `${glow.x}px`);
  style.setProperty('--mk-glass-glow-y', `${glow.y}px`);
  style.setProperty('--mk-glass-glow-size', `${glow.radius * 1.6}px`);
}

function pressedOf(element: HTMLElement): Pressed {
  let pressed = all.get(element);
  if (!pressed) {
    const flex = new Flex();
    const it: Pressed = {
      flex,
      undrive: undefined,
      step: (dt) => {
        const moving = flex.step(dt);
        bend(element, flex);
        light(element, flex);
        if (moving || flex.held) return true;
        clear(element, 'scale', 'translate');
        it.undrive?.();
        it.undrive = undefined;
        return false;
      },
    };
    all.set(element, (pressed = it));
  }
  return pressed;
}

export function press(event: PointerEvent, element: HTMLElement): void {
  const { flex, step } = pressedOf(element);
  const pressed = all.get(element)!;
  pressed.undrive ??= drive(element);
  flex.press(localOf(element)(event), element.offsetWidth, element.offsetHeight, byMouse(event));
  animate(step);
  follow(event, element, {
    move: (at) => {
      flex.move(at);
      animate(step);
    },
    up: () => {
      flex.release();
      animate(step);
    },
  });
}
