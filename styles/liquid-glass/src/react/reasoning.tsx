"use client";

import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";

export type ReasoningLabels = Pick<typeof MESSAGES, "thinking" | "thought" | "thoughtFor">;

export interface ReasoningProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the model thought: text or a Markdown. */
  children?: ReactNode;
  /** It is thinking right now. */
  streaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens while it thinks and closes afterwards, until the reader opens or closes it. Default true. */
  auto?: boolean;
  /** How long it took, in seconds. Without it the time is measured. */
  duration?: number;
  /** In place of the built-in heading. */
  title?: ReactNode;
  labels?: Partial<ReasoningLabels>;
}

export const Reasoning: ForwardRefExoticComponent<ReasoningProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, ReasoningProps>(function Reasoning(_props, _ref) {
  return null;
});
