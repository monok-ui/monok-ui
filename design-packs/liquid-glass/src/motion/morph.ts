/** A button that turns into its menu, and the menu that goes back into it. */
import { clear, drive } from './bend.js';
import { animate } from './loop.js';
import { clamp, mix, reducedMotion, Spring, type Timing } from './spring.js';

const opens: Timing = [0.35, 0.75];
const closes: Timing = [0.36, 0.9];

interface Shape {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

const shapeOf = (element: Element): Shape => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height, radius: Math.min(width, height) / 2 };
};

/** Shows `menu`, which lies at `to`, in the shape that it has between the button and itself. */
function draw(menu: HTMLElement, from: Shape, to: Shape, amount: number): void {
  const at = (name: keyof Shape) => mix(from[name], to[name], amount);
  const width = Math.max(1, at('width'));
  const height = Math.max(1, at('height'));
  const scale = mix(Math.min(1, from.width / to.width), 1, amount);
  const { style } = menu;
  style.setProperty('transform-origin', '0 0');
  style.setProperty('translate', `${at('x') - to.x}px ${at('y') - to.y}px`);
  style.setProperty('scale', String(scale));
  const right = to.width - width / scale;
  const bottom = to.height - height / scale;
  style.setProperty('clip-path', `inset(0 ${right}px ${bottom}px 0 round ${clamp(at('radius'), 0, Math.min(width, height) / 2) / scale}px)`);
  style.setProperty('opacity', String(clamp(amount * 3)));
}

function fade(button: HTMLElement, amount: number): void {
  button.style.setProperty('opacity', String(clamp(1 - amount * 2)));
  button.style.setProperty('filter', amount > 0.02 ? `blur(${4 * clamp(amount)}px)` : 'none');
}

function run(from: number, to: number, timing: Timing, step: (amount: number) => void, end: () => void): void {
  const spring = new Spring(from, timing);
  spring.to(to);
  step(from);
  animate((dt) => {
    if (spring.step(dt)) {
      step(spring.value);
      return true;
    }
    end();
    return false;
  });
}

interface Open {
  readonly menu: HTMLElement;
  readonly copy: () => { menu: HTMLElement; remove: () => void };
  readonly from: Shape;
  readonly to: Shape;
}
const open = new WeakMap<HTMLElement, Open>();

export function openMenu(button: HTMLElement, menu: HTMLElement): void {
  if (reducedMotion()) return;
  menu.style.setProperty('animation', 'none');
  const from = shapeOf(button);
  const to = { ...shapeOf(menu), radius: Number.parseFloat(getComputedStyle(menu).borderTopLeftRadius) || 0 };
  if (!(to.width > 0 && from.width > 0)) return;
  const parent = menu.parentElement!;
  open.set(button, {
    menu,
    from,
    to,
    // The framework removes its menu at once, so a picture of it goes back into the button.
    copy: () => {
      const copy = menu.cloneNode(true) as HTMLElement;
      copy.removeAttribute('id');
      for (const element of copy.querySelectorAll('[id]')) element.removeAttribute('id');
      copy.inert = true;
      copy.setAttribute('aria-hidden', 'true');
      copy.removeAttribute('role');
      // The framework may remove the container of the menu too, so the picture gets one like it.
      const { body } = menu.ownerDocument;
      const host = parent === body ? copy : (parent.cloneNode(false) as HTMLElement);
      if (host !== copy) host.append(copy);
      body.append(host);
      return { menu: copy, remove: () => host.remove() };
    },
  });
  const undrive = drive(button);
  run(
    0,
    1,
    opens,
    (amount) => {
      draw(menu, from, to, amount);
      fade(button, amount);
    },
    () => {
      clear(menu, 'translate', 'scale', 'clip-path', 'opacity');
      undrive();
    }
  );
}

export function closeMenu(button: HTMLElement): void {
  const opened = open.get(button);
  if (!opened) return;
  open.delete(button);
  const done = () => clear(button, 'opacity', 'filter');
  if (reducedMotion() || !button.isConnected || !opened.menu.childElementCount) return done();
  const copy = opened.copy();
  const undrive = drive(button);
  run(
    1,
    0,
    closes,
    (amount) => {
      draw(copy.menu, shapeOf(button), opened.to, amount);
      if (!open.has(button)) fade(button, amount);
    },
    () => {
      copy.remove();
      undrive();
      if (!open.has(button)) done();
    }
  );
}
