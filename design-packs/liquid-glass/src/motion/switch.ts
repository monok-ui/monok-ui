/** The switch. Its thumb follows the finger, and turns the switch once it is pulled far enough. */
import { clear, drive } from './bend.js';
import { follow, pullOf, readsLeft, swallowClick } from './drag.js';
import { Lift } from './lift.js';
import { animate, type Step } from './loop.js';
import { band, clamp, Spring } from './spring.js';

/** Of a switch 28 high. */
const thumb = { off: 20.5, on: 42.5, rest: [37, 24], lifted: [58, 38.33] } as const;
const turnAt = 25;

const isOn = (track: HTMLElement) => track.getAttribute('aria-checked') === 'true';

interface Motion {
  readonly x: Spring;
  readonly lift: Lift;
  held: { from: boolean; pull: number; give: number } | undefined;
  readonly step: Step;
  undrive: (() => void) | undefined;
}
const all = new WeakMap<HTMLElement, Motion>();

function motionOf(track: HTMLElement, knob: HTMLElement): Motion {
  const known = all.get(track);
  if (known) return known;
  const x = new Spring(isOn(track) ? thumb.on : thumb.off, [0.3, 1]);
  const lift = new Lift('thumb');
  const motion: Motion = {
    x,
    lift,
    held: undefined,
    undrive: undefined,
    step: (dt) => {
      const { held } = motion;
      const k = track.offsetHeight / 28 || 1;
      const at = (held ? held.from : isOn(track)) ? thumb.on : thumb.off;
      const wanted = at + (held?.pull ?? 0);
      const inside = clamp(wanted, thumb.off, thumb.on);
      x.to(inside + band(wanted - inside, held?.give ?? 1));
      const sliding = x.step(dt, 0.01);
      const mirrored = readsLeft(track);
      const middle = track.offsetWidth / 2;
      lift.place(
        { x: middle + (x.value * k - middle) * (mirrored ? -1 : 1), y: 14 * k },
        [thumb.rest[0] * k, thumb.rest[1] * k],
        [thumb.lifted[0] * k, thumb.lifted[1] * k]
      );
      const lifting = lift.step(dt);
      const { box } = lift;
      const [width, height] = [thumb.rest[0] * k, thumb.rest[1] * k];
      const { style } = knob;
      style.setProperty('inset', '0 auto auto 0');
      style.setProperty('translate', `${box.x + (box.width - width) / 2}px ${box.y + (box.height - height) / 2}px`);
      style.setProperty('scale', `${box.width / width} ${box.height / height}`);
      track.toggleAttribute('data-mk-lifted', lift.clear);
      if (sliding || lifting || held) return true;
      clear(knob, 'inset', 'translate', 'scale');
      motion.undrive?.();
      motion.undrive = undefined;
      return false;
    },
  };
  all.set(track, motion);
  return motion;
}

export function holdSwitch(event: PointerEvent, track: HTMLElement): void {
  const knob = track.querySelector<HTMLElement>('[data-part="thumb"]');
  if (!knob || track.getAttribute('aria-readonly') === 'true') return;
  const motion = motionOf(track, knob);
  if (!motion.undrive) {
    motion.x.jump(isOn(track) ? thumb.on : thumb.off);
    const [track_, knob_] = [drive(track), drive(knob)];
    motion.undrive = () => {
      track_();
      knob_();
    };
  }
  const side = readsLeft(track) ? -1 : 1;
  const held = { from: isOn(track), pull: 0, give: pullOf(event) };
  let from: number | undefined;
  let turnedAt = 0;
  let on = held.from;
  let tap = true;
  motion.held = held;
  motion.lift.lift();
  animate(motion.step);
  follow(event, track, {
    move: ({ x }) => {
      from ??= x;
      held.pull = ((x - from) / (track.offsetHeight / 28 || 1)) * side;
      const since = held.pull - turnedAt;
      if (Math.sign(since) !== (on ? -1 : 1) || Math.abs(since) <= turnAt) return;
      tap = false;
      turnedAt = held.pull;
      on = !on;
      track.click();
    },
    up: (_, cancelled) => {
      motion.held = undefined;
      // The switch has been turned under the finger, or is turned now. The browser's click would turn it again.
      if (cancelled ? on !== held.from : tap) track.click();
      if (!cancelled) swallowClick(window);
      motion.lift.lower();
      animate(motion.step);
    },
  });
}
