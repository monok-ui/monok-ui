/** A thumb or a selection that lifts off its track while it is held, and turns into a lens. */
import { Drift, type Point } from './flex.js';
import { mix, Spring, type Timing } from './spring.js';

type Size = readonly [width: number, height: number];

/** A thumb springs up and down. A selection glides. */
const thumbs = { up: [0.27, 0.625] as Timing, down: [0.5, 0.7] as Timing, kick: [0.032, 0.016] as const };
const glides = { up: [0.25, 1] as Timing, down: [0.25, 1] as Timing, kick: [0, 0] as const };
/** Once up, it stays up at least this long. */
const hang = 0.22;

export class Lift {
  readonly size = new Spring(0, [0.25, 1]);
  readonly #drift = new Drift();
  readonly #kind: typeof thumbs | typeof glides;
  #at: Point = { x: 0, y: 0 };
  #rest: Size = [0, 0];
  #lifted: Size = [0, 0];
  #held = false;
  #up = 0;

  constructor(kind: 'thumb' | 'selection') {
    this.#kind = kind === 'thumb' ? thumbs : glides;
  }

  /** Whether it looks like a lens. */
  get clear(): boolean {
    return this.#held || this.size.target === 1 || this.size.value > 0.35;
  }

  lift(): void {
    this.#held = true;
    this.#up = 0;
    this.size.to(1, this.#kind.up, this.#kind.kick[0]);
  }

  lower(): void {
    this.#held = false;
  }

  /** Its centre, and its size at rest and lifted. */
  place(at: Point, rest: Size, lifted: Size): void {
    this.#at = at;
    this.#rest = rest;
    this.#lifted = lifted;
  }

  step(dt: number): boolean {
    this.#up += dt;
    if (!this.#held && this.size.target === 1 && this.#up >= hang)
      this.size.to(0, this.#kind.down, this.#kind.kick[1]);
    const moving = this.size.step(dt);
    const leaning = this.#drift.step(dt);
    const [width, height] = this.size.target === 1 ? this.#lifted : this.#rest;
    const drawn = { x: this.#at.x + this.#drift.x.value, y: this.#at.y + this.#drift.y.value };
    this.#drift.follow(drawn, width, height, this.#held, dt);
    return moving || leaning || this.size.target === 1;
  }

  /** Where it is now, bent by its own speed. */
  get box() {
    const { scaleX, scaleY, x, y } = this.#drift;
    const width = mix(this.#rest[0], this.#lifted[0], this.size.value) * scaleX.value;
    const height = mix(this.#rest[1], this.#lifted[1], this.size.value) * scaleY.value;
    return { x: this.#at.x + x.value - width / 2, y: this.#at.y + y.value - height / 2, width, height };
  }
}
