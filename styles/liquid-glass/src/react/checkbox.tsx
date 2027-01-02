"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type InputHTMLAttributes,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "defaultChecked" | "onChange"> {
  /** Whether it is on, when controlled. */
  checked?: boolean;
  /** Whether it starts on, when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** Neither on nor off: some of what it stands for is on. */
  indeterminate?: boolean;
}

/** A box that's ticked or not, as a macOS checkbox. It's the browser's own, so it labels and submits as one. */
export const Checkbox: ForwardRefExoticComponent<CheckboxProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  CheckboxProps
>(function Checkbox({ checked: controlled, defaultChecked = false, onCheckedChange, indeterminate = false, className, ...props }, forwardedRef) {
  const ref = useRef<HTMLInputElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);
  const [checked, setChecked] = useControllable(controlled, defaultChecked, onCheckedChange);

  useEffect(() => {
    ref.current!.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className={cx("mk-glass mk-glass-checkbox", className)}
      checked={checked}
      onChange={(event) => setChecked(event.target.checked)}
      {...props}
    />
  );
});
