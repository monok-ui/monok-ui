"use client";

import { forwardRef, type ButtonHTMLAttributes, type ForwardRefExoticComponent, type ReactNode, type RefAttributes } from "react";

import { cx } from "./cx.js";

export interface QuietButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  /** Its name, for screen readers. */
  label: string;
}

/** A small button without glass of its own, for what stands beside text: an icon that gets a ground under the pointer. */
export const QuietButton: ForwardRefExoticComponent<QuietButtonProps & RefAttributes<HTMLButtonElement>> = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  QuietButtonProps
>(function QuietButton({ icon, label, className, ...props }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} className={cx("mk-glass-quiet", className)} {...props}>
      {icon}
    </button>
  );
});
