"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type SelectHTMLAttributes,
} from "react";
import { ChevronsUpDown } from "lucide-react";

import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { useRefraction } from "./internal/refraction.js";

export interface SelectItem {
  /** What the item is known by. */
  value: string;
  /** The text shown. */
  label: string;
  /** Whether it cannot be chosen. */
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "defaultValue" | "onChange" | "multiple" | "size"> {
  /** What it lists: the options to choose from. */
  items: SelectItem[];
  /** The chosen value, when controlled. */
  value?: string;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value. */
  onValueChange?: (value: string) => void;
  /** Inline styles of the whole control. */
  style?: CSSProperties;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}

/**
 * A button of glass that shows one choice and pops up the rest, as a macOS
 * pop-up button. The list is the browser's own, so it's the system's on a
 * phone, and it labels and submits as a select.
 */
export const Select: ForwardRefExoticComponent<SelectProps & RefAttributes<HTMLSelectElement>> = /* @__PURE__ */ forwardRef<
  HTMLSelectElement,
  SelectProps
>(function Select({ items, value: controlled, defaultValue, onValueChange, size, className, style, ...props }, forwardedRef) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  useImperativeHandle(forwardedRef, () => selectRef.current!);
  useRefraction(rootRef);
  const initial = defaultValue ?? items[0]?.value ?? "";
  const [value, setValue] = useControllable(controlled, initial, onValueChange);

  // A form's reset puts the browser's select back to its first option without
  // a word: it's put back to what it started as, and says so.
  const latest = useRef({ value, initial, setValue });
  latest.current = { value, initial, setValue };
  useEffect(() => {
    const select = selectRef.current!;
    const form = select.form;
    if (!form) return;
    const reset = () =>
      // Once the form has reset it.
      setTimeout(() => {
        const { value, initial, setValue } = latest.current;
        if (value !== initial) setValue(initial);
        select.value = initial;
      });
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);

  return (
    <span ref={rootRef} className={cx("mk-glass mk-glass-glass mk-glass-select", className)} style={style} data-disabled={props.disabled ? "" : undefined} data-size={size}>
      <select ref={selectRef} value={value} onChange={(event) => setValue(event.target.value)} {...props}>
        {items.map((item) => (
          <option key={item.value} value={item.value} disabled={item.disabled}>
            {item.label}
          </option>
        ))}
      </select>
      <ChevronsUpDown size={16} strokeWidth={1.8} absoluteStrokeWidth aria-hidden />
    </span>
  );
});
