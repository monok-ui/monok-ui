"use client";

import { useReasoning } from "@monok-ui/ai/react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { forwardRef, useId, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { cx } from "./internal/cx.js";
import { Fold } from "./internal/fold.js";

export type ReasoningLabels = Pick<typeof MESSAGES, "thinking" | "thought" | "thoughtFor">;

export interface ReasoningProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What the model thought: text or a Markdown. */
  children?: ReactNode;
  /** It is thinking right now. */
  streaming?: boolean;
  /** Whether it is open, when controlled. */
  open?: boolean;
  /** Whether it is open at first. Without it, that depends on `streaming`. */
  defaultOpen?: boolean;
  /** Called with the new state when it opens or closes, also when it closes by itself. */
  onOpenChange?: (open: boolean) => void;
  /** Opens while it thinks and closes afterwards, until the reader opens or closes it. Default true. */
  auto?: boolean;
  /** How long it took, in seconds. Without it the time is measured. */
  duration?: number;
  /** In place of the built-in heading. */
  title?: ReactNode;
  /** Replaces built-in text of this component. */
  labels?: Partial<ReasoningLabels>;
}

/** What the model thought before answering, folded under a quiet heading that shimmers while it thinks. */
export const Reasoning: ForwardRefExoticComponent<ReasoningProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ReasoningProps
>(function Reasoning({ children, streaming, open, defaultOpen, onOpenChange, auto, duration, title, labels, className, ...props }, ref) {
  const label = { ...MESSAGES, ...labels };
  const panelId = useId();
  const state = useReasoning({ streaming, open, defaultOpen, auto, duration, onOpenChange });
  const hasBody = children !== undefined && children !== null && children !== false && children !== "";
  const heading = title ?? (state.streaming ? label.thinking : state.seconds === null ? label.thought : label.thoughtFor(state.seconds));

  return (
    <div
      ref={ref}
      className={cx("mk-glass mk-glass-reasoning", className)}
      data-streaming={state.streaming ? "" : undefined}
      data-open={hasBody && state.open ? "" : undefined}
      {...props}
    >
      {hasBody ? (
        <>
          <button
            type="button"
            className="mk-glass-reasoning-trigger"
            aria-expanded={state.open}
            aria-controls={panelId}
            onClick={state.toggle}
          >
            <Lightbulb className="mk-glass-reasoning-icon" aria-hidden />
            <span className="mk-glass-reasoning-label">{heading}</span>
            <ChevronDown className="mk-glass-reasoning-chevron" aria-hidden />
          </button>
          <Fold id={panelId} open={state.open} className="mk-glass-reasoning-body">
            <div className="mk-glass-reasoning-content">{children}</div>
          </Fold>
        </>
      ) : (
        <div className="mk-glass-reasoning-heading">
          <Lightbulb className="mk-glass-reasoning-icon" aria-hidden />
          <span className="mk-glass-reasoning-label">{heading}</span>
        </div>
      )}
    </div>
  );
});
