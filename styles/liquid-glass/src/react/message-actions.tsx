"use client";

import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";

export type MessageActionsLabels = Pick<typeof MESSAGES, "copy" | "copied" | "copyFailed" | "regenerate" | "goodAnswer" | "badAnswer" | "previousAnswer" | "nextAnswer" | "answerOf">;

export type Feedback = "up" | "down";

export interface AnswerBranch {
  /** Which answer is shown, from 0. */
  index: number;
  count: number;
  onChange: (index: number) => void;
}

export interface MessageActionsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** Shows a button that copies this text. */
  text?: string;
  onCopy?: (text: string) => void;
  /** Shows a button that asks for another answer. */
  onRegenerate?: () => void;
  /** What the reader thinks of it, when controlled. */
  feedback?: Feedback | null;
  defaultFeedback?: Feedback | null;
  /** Shows two buttons to rate it. Pressing the chosen one again takes it back (null). */
  onFeedbackChange?: (feedback: Feedback | null) => void;
  /** Several answers to one question. Shown from two on. */
  branch?: AnswerBranch;
  /** Rests what changes the conversation, while an answer is being written. Copying and rating still work. */
  disabled?: boolean;
  /** More buttons, after the others. */
  children?: ReactNode;
  labels?: Partial<MessageActionsLabels>;
}

export const MessageActions: ForwardRefExoticComponent<MessageActionsProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<HTMLDivElement, MessageActionsProps>(function MessageActions(_props, _ref) {
  return null;
});
