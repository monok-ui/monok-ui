"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type RefAttributes,
} from "react";
import { Minus, Plus } from "lucide-react";

import { MESSAGES } from "../shared/messages.js";
import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { usePress } from "./internal/press.js";
import { useRefraction } from "./internal/refraction.js";

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The number, when controlled. */
  value?: number;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new value. */
  onValueChange?: (value: number) => void;
  /** The least value. */
  min?: number;
  /** The greatest value. */
  max?: number;
  /** How much a press adds or takes away. */
  step?: number;
  /** The name its value is submitted under in a form. */
  name?: string;
  /** Whether it cannot be used. */
  disabled?: boolean;
  /** What the button that takes away is called. */
  decreaseLabel?: string;
  /** What the button that adds is called. */
  increaseLabel?: string;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}

/**
 * Two buttons on one piece of glass that take a number down or up a step.
 * It shows no number itself: put the value beside it.
 */
export const Stepper: ForwardRefExoticComponent<StepperProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  StepperProps
>(function Stepper(
  { value: controlled, defaultValue = 0, onValueChange, min = -Infinity, max = Infinity, step = 1, name, disabled, decreaseLabel = MESSAGES.decrease, increaseLabel = MESSAGES.increase, size, className, ...props },
  forwardedRef,
) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);
  usePress(ref);
  useRefraction(ref);
  const [value, setValue] = useControllable(controlled, defaultValue, onValueChange);

  // A form's reset passes a hidden input by: it's put back to what it started as.
  const latest = useRef({ value, defaultValue, setValue });
  latest.current = { value, defaultValue, setValue };
  useEffect(() => {
    const form = ref.current!.closest("form");
    if (!form || name == null) return;
    const reset = () => {
      const { value, defaultValue, setValue } = latest.current;
      if (value !== defaultValue) setValue(defaultValue);
    };
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [name]);

  // Stepped in whole steps, so 0.1 three times is 0.3 and not a hair over.
  const places = (String(step).split(".")[1] ?? "").length;
  const by = (direction: 1 | -1) => {
    const next = Math.min(max, Math.max(min, Number((value + direction * step).toFixed(places))));
    if (next !== value) setValue(next);
  };

  // Held, a button keeps stepping: after a pause, then ten times a second.
  const again = useRef(by);
  again.current = by;
  const held = useRef(0);
  const release = () => {
    clearTimeout(held.current);
    clearInterval(held.current);
  };
  useEffect(() => release, []);
  const hold = (direction: 1 | -1) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    release();
    held.current = window.setTimeout(() => {
      held.current = window.setInterval(() => again.current(direction), 100);
    }, 450);
  };

  // At its least or its most a button is only marked off, not turned off:
  // turned off, it would drop the focus it has.
  const button = (direction: 1 | -1, label: string, icon: ReactNode) => {
    const spent = direction < 0 ? value <= min : value >= max;
    return (
      <button
        type="button"
        aria-label={label}
        aria-disabled={spent || undefined}
        disabled={disabled}
        onClick={(event) => event.detail === 0 && by(direction)}
        onPointerDown={(event) => {
          if (event.button !== 0 || spent) return;
          by(direction);
          hold(direction)(event);
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
      >
        {icon}
      </button>
    );
  };

  return (
    <div ref={ref} role="group" className={cx("mk-glass mk-glass-glass mk-glass-stepper", className)} data-disabled={disabled ? "" : undefined} data-size={size} {...props}>
      {button(-1, decreaseLabel, <Minus size={16} strokeWidth={1.8} absoluteStrokeWidth aria-hidden />)}
      {button(1, increaseLabel, <Plus size={16} strokeWidth={1.8} absoluteStrokeWidth aria-hidden />)}
      {/* It shows no number, but says it as it changes to those who can't see the one beside it. */}
      <output className="mk-glass-stepper-value" aria-live="polite">
        {value}
      </output>
      {name != null && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </div>
  );
});
