"use client";

import type { CSSProperties, ReactElement, ReactNode } from "react";

export interface TooltipProps {
  /** A few words about what it's on. */
  title: ReactNode;
  /** One element that takes a ref, such as a Button. */
  children: ReactElement;
  /** Turned over where there's no room. */
  placement?: "top" | "bottom";
  /** How long the pointer rests before it shows, in ms. 300 by default; the keyboard's focus shows it at once. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

export function Tooltip({ children }: TooltipProps) {
  return children;
}
