"use client";

import type { ToolCallStatus } from "@monok-ui/ai";
import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";

export type ToolCallLabels = Pick<typeof MESSAGES, "toolPreparing" | "toolApproval" | "toolRunning" | "toolDone" | "toolError" | "toolDenied" | "toolInput" | "toolOutput" | "allow" | "deny">;

export interface ToolCallProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The name of the tool, such as `get_weather`. */
  name: string;
  /** In place of the name, for readers: `Look up the weather`. */
  title?: ReactNode;
  status: ToolCallStatus;
  input?: unknown;
  output?: unknown;
  /** What went wrong. Shown with the status `error`, also while it is closed. */
  error?: ReactNode;
  icon?: ReactNode;
  /** Ask the reader with the status `approval`. Both are needed for the buttons to show. */
  onApprove?: () => void;
  onDeny?: () => void;
  /** Whether its input and result are shown. Closed by default. With `approval` the input is always shown: nobody should allow what they cannot see. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shows the result its own way, in place of `output`. */
  children?: ReactNode;
  labels?: Partial<ToolCallLabels>;
}

export const ToolCall: ForwardRefExoticComponent<ToolCallProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, ToolCallProps>(function ToolCall(_props, _ref) {
  return null;
});
