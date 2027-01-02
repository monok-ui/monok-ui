"use client";

import { stepBranch } from "@monok-ui/ai";
import { useCopy } from "@monok-ui/ai/react";
import { Check, ChevronLeft, ChevronRight, Copy, RotateCw, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { QuietButton } from "./internal/quiet.js";
import { Tooltip } from "./tooltip.js";

export type MessageActionsLabels = Pick<
  typeof MESSAGES,
  "copy" | "copied" | "copyFailed" | "regenerate" | "goodAnswer" | "badAnswer" | "previousAnswer" | "nextAnswer" | "answerOf"
>;

export type Feedback = "up" | "down";

export interface AnswerBranch {
  /** Which answer is shown, from 0. */
  index: number;
  /** How many answers there are. */
  count: number;
  /** Called with the answer to show. */
  onChange: (index: number) => void;
}

export interface MessageActionsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** Shows a button that copies this text. */
  text?: string;
  /** Called once the text is copied. */
  onCopy?: (text: string) => void;
  /** Shows a button that asks for another answer. */
  onRegenerate?: () => void;
  /** What the reader thinks of it, when controlled. */
  feedback?: Feedback | null;
  /** What the reader thinks of it at first. This alone shows the two buttons, too. */
  defaultFeedback?: Feedback | null;
  /** Shows two buttons to rate it. Pressing the chosen one again takes it back (null). */
  onFeedbackChange?: (feedback: Feedback | null) => void;
  /** Several answers to one question. Shown from two on. */
  branch?: AnswerBranch;
  /** Rests what changes the conversation, while an answer is being written. Copying and rating still work. */
  disabled?: boolean;
  /** More buttons, after the others. */
  children?: ReactNode;
  /** Replaces built-in text of this component. */
  labels?: Partial<MessageActionsLabels>;
}

/** Quiet buttons under an answer: switch between answers, copy, ask again, rate, and any extras. */
export const MessageActions: ForwardRefExoticComponent<MessageActionsProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  MessageActionsProps
>(function MessageActions(
  {
    text,
    onCopy,
    onRegenerate,
    feedback: controlledFeedback,
    defaultFeedback,
    onFeedbackChange,
    branch,
    disabled = false,
    children,
    labels,
    className,
    ...props
  },
  ref,
) {
  const label = { ...MESSAGES, ...labels };
  const [copied, copy] = useCopy(onCopy);
  const [feedback, setFeedback] = useControllable<Feedback | null>(controlledFeedback, defaultFeedback ?? null, onFeedbackChange);

  const showRating = onFeedbackChange !== undefined || controlledFeedback !== undefined || defaultFeedback !== undefined;
  const showBranch = branch !== undefined && branch.count > 1;
  const prevIndex = showBranch ? stepBranch(branch.index, branch.count, -1) : null;
  const nextIndex = showBranch ? stepBranch(branch.index, branch.count, 1) : null;
  const prevDisabled = disabled || prevIndex === null;
  const nextDisabled = disabled || nextIndex === null;

  const copySaid = copied === "copied" ? label.copied : copied === "failed" ? label.copyFailed : "";
  const copyLabel = copySaid || label.copy;

  return (
    <div ref={ref} className={cx("mk-glass mk-glass-message-actions", className)} {...props}>
      {showBranch ? (
        <div className="mk-glass-message-actions-branch">
          <Tooltip title={label.previousAnswer}>
            <QuietButton
              className="mk-glass-message-actions-arrow"
              label={label.previousAnswer}
              icon={<ChevronLeft aria-hidden />}
              aria-disabled={prevDisabled || undefined}
              onClick={() => {
                if (disabled || prevIndex === null) return;
                branch.onChange(prevIndex);
              }}
            />
          </Tooltip>
          <span className="mk-glass-message-actions-count" dir="ltr" aria-hidden>
            {branch.index + 1} / {branch.count}
          </span>
          <Tooltip title={label.nextAnswer}>
            <QuietButton
              className="mk-glass-message-actions-arrow"
              label={label.nextAnswer}
              icon={<ChevronRight aria-hidden />}
              aria-disabled={nextDisabled || undefined}
              onClick={() => {
                if (disabled || nextIndex === null) return;
                branch.onChange(nextIndex);
              }}
            />
          </Tooltip>
          <span role="status" className="mk-glass-unseen">
            {label.answerOf(branch.index + 1, branch.count)}
          </span>
        </div>
      ) : null}

      {text !== undefined ? (
        <>
          <Tooltip title={copyLabel}>
            <QuietButton
              label={copyLabel}
              data-state={copied}
              icon={copied === "copied" ? <Check aria-hidden /> : copied === "failed" ? <X aria-hidden /> : <Copy aria-hidden />}
              onClick={() => void copy(text)}
            />
          </Tooltip>
          <span role="status" className="mk-glass-unseen">
            {copySaid}
          </span>
        </>
      ) : null}

      {onRegenerate !== undefined ? (
        <Tooltip title={label.regenerate}>
          <QuietButton
            label={label.regenerate}
            icon={<RotateCw aria-hidden />}
            aria-disabled={disabled || undefined}
            onClick={() => {
              if (disabled) return;
              onRegenerate();
            }}
          />
        </Tooltip>
      ) : null}

      {showRating ? (
        <>
          <Tooltip title={label.goodAnswer}>
            <QuietButton
              label={label.goodAnswer}
              aria-pressed={feedback === "up"}
              icon={<ThumbsUp aria-hidden />}
              onClick={() => setFeedback(feedback === "up" ? null : "up")}
            />
          </Tooltip>
          <Tooltip title={label.badAnswer}>
            <QuietButton
              label={label.badAnswer}
              aria-pressed={feedback === "down"}
              icon={<ThumbsDown aria-hidden />}
              onClick={() => setFeedback(feedback === "down" ? null : "down")}
            />
          </Tooltip>
        </>
      ) : null}

      {children}
    </div>
  );
});
