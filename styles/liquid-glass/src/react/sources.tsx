"use client";

import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";

export type SourcesLabels = Pick<typeof MESSAGES, "sources" | "source">;

export interface SourceItem {
  /** The number the text points at it with. */
  id: string;
  title?: string;
  /** Without a safe address it is shown, but leads nowhere. */
  url?: string;
  description?: string;
  /** In place of the number, such as the sign of a website. Nothing is loaded by itself. */
  icon?: ReactNode;
}

export interface SourcesProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  sources: readonly SourceItem[];
  /** In place of the built-in heading. */
  title?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<SourcesLabels>;
}

export const Sources: ForwardRefExoticComponent<SourcesProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, SourcesProps>(function Sources(_props, _ref) {
  return null;
});
