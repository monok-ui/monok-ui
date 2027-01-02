"use client";

import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";

export type SuggestionsLabels = Pick<typeof MESSAGES, "suggestions">;

export interface Suggestion {
  label: string;
  /** What is sent, when it is more than the label. */
  value?: string;
  description?: string;
  icon?: ReactNode;
}

export interface SuggestionsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  items: readonly (string | Suggestion)[];
  /** Gets the `value`, or the label without one. */
  onSelect: (value: string) => void;
  /** `wrap` (default) sets them side by side, `list` one below the other. */
  layout?: "wrap" | "list";
  disabled?: boolean;
  labels?: Partial<SuggestionsLabels>;
}

export const Suggestions: ForwardRefExoticComponent<SuggestionsProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, SuggestionsProps>(function Suggestions(_props, _ref) {
  return null;
});
