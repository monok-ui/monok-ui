"use client";

import type { HTMLAttributes } from "react";

import { cx } from "./cx.js";

/** What opens and closes below its heading. Closed, it's out of reach for Tab and screen readers too. */
export function Fold({ open, className, children, ...props }: HTMLAttributes<HTMLDivElement> & { open: boolean }) {
  return (
    <div className={cx("mk-glass-fold", className)} data-open={open ? "" : undefined} {...props}>
      <div>{children}</div>
    </div>
  );
}
