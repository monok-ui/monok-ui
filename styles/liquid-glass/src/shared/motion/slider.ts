/** The slider. The browser moves its thumb. Pulled past an end, the whole track gives and gets thinner. */
import { clear, drive } from './bend.js';
import { follow, pullOf } from './drag.js';
import { animate, type Step } from './loop.js';
import { band, clamp, mix, Spring } from './spring.js';

const all = new WeakMap<HTMLElement, { pull: Spring; step: Step; undrive: (() => void) | undefined }>();

export function holdSlider(event: PointerEvent, slider: HTMLElement): void {
  let motion = all.get(slider);
  if (!motion) {
    const pull = new Spring(0, [0.4, 1]);
    const it = {
      pull,
      undrive: undefined as (() => void) | undefined,
      step: (dt: number) => {
        const moving = pull.step(dt, 0.01);
        const pulled = Math.abs(pull.value);
        const width = slider.offsetWidth || 1;
        slider.style.setProperty('scale', `${1 + (0.73 * pulled) / width} 1`);
        slider.style.setProperty('translate', `${0.77 * pull.value}px`);
        slider.style.setProperty('--mk-glass-slider-size', `${mix(6, 2, clamp(pulled / 12))}px`);
        if (moving || pull.target !== 0) return true;
        clear(slider, 'scale', 'translate', '--mk-glass-slider-size');
        it.undrive?.();
        it.undrive = undefined;
        return false;
      },
    };
    all.set(slider, (motion = it));
  }
  const { pull, step } = motion;
  motion.undrive ??= drive(slider);
  follow(event, slider, {
    move: ({ x }, move) => {
      const past = x - clamp(x, 0, slider.offsetWidth);
      pull.to(band(past, pullOf(move)), [0.2, 1]);
      animate(step);
    },
    up: () => {
      pull.to(0, [0.4, 0.6]);
      animate(step);
    },
  });
}
