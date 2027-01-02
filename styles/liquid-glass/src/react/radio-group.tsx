"use client";

import {
  forwardRef,
  useId,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";

export interface RadioGroupItem {
  /** What the item is known by. */
  value: string;
  /** The text shown. */
  label: ReactNode;
  /** Whether it cannot be chosen. */
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** What it lists: the radio choices. */
  items: RadioGroupItem[];
  /** The chosen item's `value`, or `null` for none. */
  value?: string | null;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value. */
  onValueChange?: (value: string) => void;
  /** The name its value is submitted under in a form. */
  name?: string;
  /** Whether it cannot be used. */
  disabled?: boolean;
  /** Whether its items run down the page or across it. */
  orientation?: "vertical" | "horizontal";
}

/** A choice of one from a few, as macOS radio buttons. They're the browser's own, so the arrows move the choice and a form submits it. */
export const RadioGroup: ForwardRefExoticComponent<RadioGroupProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  RadioGroupProps
>(function RadioGroup(
  { items, value: controlled, defaultValue = null, onValueChange, name, disabled, orientation = "vertical", className, ...props },
  ref,
) {
  const own = useId();
  const [value, setValue] = useControllable<string | null, string>(controlled, defaultValue, onValueChange);

  return (
    <div ref={ref} role="radiogroup" aria-orientation={orientation} className={cx("mk-glass mk-glass-radio-group", className)} data-orientation={orientation} {...props}>
      {items.map((item) => (
        <label key={item.value} className="mk-glass-radio" data-disabled={disabled || item.disabled ? "" : undefined}>
          <input
            type="radio"
            name={name ?? own}
            value={item.value}
            checked={item.value === value}
            disabled={disabled || item.disabled}
            onChange={() => setValue(item.value)}
          />
          <span>{item.label}</span>
        </label>
      ))}
    </div>
  );
});
