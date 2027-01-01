/** One frame loop for everything that moves. It sleeps when nothing does. */

/** Moves on by `dt` seconds, and says whether it still moves. */
export type Step = (dt: number) => boolean;

/** The longest step at once, so that a hiccup does not fling things. */
const longest = 1 / 30;
const steps = new Set<Step>();
let frame = 0;
let last: number | undefined;

const tick = (now: number): void => {
  const dt = Math.min(longest, last === undefined ? 1 / 120 : (now - last) / 1000);
  last = now;
  for (const step of [...steps]) if (!step(dt)) steps.delete(step);
  frame = steps.size > 0 ? requestAnimationFrame(tick) : 0;
  if (!frame) last = undefined;
};

export function animate(step: Step): void {
  steps.add(step);
  frame ||= requestAnimationFrame(tick);
}

export function stop(step: Step): void {
  steps.delete(step);
}
