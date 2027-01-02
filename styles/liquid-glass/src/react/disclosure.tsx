"use client";

import { ChevronDown } from "lucide-react";
import { forwardRef, useId, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { Fold } from "./internal/fold.js";

export interface DisclosureProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What is always there, and opens the rest. */
  title: ReactNode;
  /** What is folded away. */
  children?: ReactNode;
  /** Whether it is open, when controlled. */
  open?: boolean;
  /** Whether it is open at first. */
  defaultOpen?: boolean;
  /** Called with the new state when the reader opens or closes it. */
  onOpenChange?: (open: boolean) => void;
  /** It can be reached, but not opened or closed. */
  disabled?: boolean;
}

/** A heading that opens and closes what lies beneath it, without a card around it. */
export const Disclosure: ForwardRefExoticComponent<DisclosureProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  DisclosureProps
>(function Disclosure({ title, children, open: controlled, defaultOpen = false, onOpenChange, disabled = false, className, ...props }, ref) {
  const [open, setOpen] = useControllable(controlled, defaultOpen, onOpenChange);
  const panelId = useId();

  return (
    <div
      ref={ref}
      className={cx("mk-glass mk-glass-disclosure", className)}
      data-open={open ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...props}
    >
      <button
        type="button"
        className="mk-glass-disclosure-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return;
          setOpen(!open);
        }}
      >
        <span className="mk-glass-disclosure-title">{title}</span>
        <ChevronDown className="mk-glass-disclosure-chevron" aria-hidden />
      </button>
      <Fold id={panelId} open={open} className="mk-glass-disclosure-body">
        <div className="mk-glass-disclosure-content">{children}</div>
      </Fold>
    </div>
  );
});
