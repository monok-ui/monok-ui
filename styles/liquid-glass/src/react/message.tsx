"use client";

import { useMessageEditor, type MessageEditorOptions } from "@monok-ui/ai/react";
import { CircleAlert, Pencil, RotateCw } from "lucide-react";
import { forwardRef, useEffect, useRef, useState, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { Button } from "./button.js";
import { cx } from "./internal/cx.js";
import { QuietButton } from "./internal/quiet.js";

export type MessageLabels = Pick<typeof MESSAGES, "you" | "assistant" | "writing" | "failed" | "retry" | "edit" | "editMessage" | "cancel" | "send">;

export interface MessageProps extends HTMLAttributes<HTMLElement> {
  /** Who wrote it. */
  from: "user" | "assistant";
  /** What it says: text, a Markdown, a Reasoning, a ToolCall, or several. */
  children?: ReactNode;
  /** Beside it, such as a picture. */
  avatar?: ReactNode;
  /** Files that came with it, over its bubble. */
  attachments?: ReactNode;
  /** An answer that has nothing to show yet. */
  pending?: boolean;
  /** It went wrong. `true` says so in general; anything else is shown instead. What had arrived stays. */
  error?: ReactNode;
  /** Shows a button to try again beside the error. */
  onRetry?: () => void;
  /** Below it, such as MessageActions. Shown on hover and on focus, and always with `actionsVisible` or a finger. */
  actions?: ReactNode;
  /** Shows the actions all the time. */
  actionsVisible?: boolean;
  /** Its text as it's edited. Needed with `onEdit`, unless it holds nothing but text. */
  text?: string;
  /** Shows a button to edit it, and gets the new text. */
  onEdit?: (text: string) => void;
  /** Replaces built-in text of this component. */
  labels?: Partial<MessageLabels>;
}

function Editor({ labels, ...options }: MessageEditorOptions & { labels: MessageLabels }) {
  const editor = useMessageEditor(options);
  return (
    <div className="mk-glass-message-editor">
      <textarea ref={editor.ref} aria-label={labels.editMessage} {...editor.inputProps} />
      <div>
        <Button size="sm" onClick={options.onCancel}>{labels.cancel}</Button>
        <Button size="sm" variant="filled" disabled={!editor.canSubmit} onClick={editor.submit}>{labels.send}</Button>
      </div>
    </div>
  );
}

/** One turn of a conversation. What the reader said is in a bubble; an answer is plain text across the page. */
export const Message: ForwardRefExoticComponent<MessageProps & RefAttributes<HTMLElement>> = /* @__PURE__ */ forwardRef<
  HTMLElement,
  MessageProps
>(function Message(
  { from, children, avatar, attachments, pending = false, error, onRetry, actions, actionsVisible, text, onEdit, labels, className, ...props },
  ref,
) {
  const label = { ...MESSAGES, ...labels };
  const [editing, setEditing] = useState(false);
  const pencil = useRef<HTMLButtonElement>(null);
  const edited = useRef(false);
  // The field is gone, so the focus goes back to what opened it.
  useEffect(() => {
    if (edited.current && !editing) pencil.current?.focus();
    edited.current = editing;
  }, [editing]);

  const failed = error !== undefined && error !== null && error !== false;
  const source = text ?? (typeof children === "string" ? children : "");
  const bare = children === undefined || children === null || children === "" || children === false;
  return (
    <article
      ref={ref}
      aria-label={from === "user" ? label.you : label.assistant}
      aria-busy={pending || undefined}
      className={cx("mk-glass mk-glass-message", className)}
      data-from={from}
      {...props}
    >
      {avatar ? <div className="mk-glass-message-avatar">{avatar}</div> : null}
      <div className="mk-glass-message-body">
        {attachments}
        {editing && onEdit ? (
          <Editor
            text={source}
            labels={label}
            onCancel={() => setEditing(false)}
            onSubmit={(next) => {
              setEditing(false);
              if (next !== source) onEdit(next);
            }}
          />
        ) : bare ? null : (
          <div className="mk-glass-message-content">{children}</div>
        )}
        {pending && !failed ? (
          <div className="mk-glass-message-pending" role="status">
            <span className="mk-glass-unseen">{label.writing}</span>
            <i aria-hidden />
            <i aria-hidden />
            <i aria-hidden />
          </div>
        ) : null}
        {failed ? (
          <div className="mk-glass-message-error" role="alert">
            <CircleAlert aria-hidden />
            <span>{error === true ? label.failed : error}</span>
            {onRetry ? <Button size="sm" icon={<RotateCw aria-hidden />} onClick={onRetry}>{label.retry}</Button> : null}
          </div>
        ) : null}
        {(actions || onEdit) && !editing ? (
          <div className="mk-glass-message-foot" data-visible={actionsVisible ? "" : undefined}>
            {onEdit ? <QuietButton ref={pencil} label={label.edit} icon={<Pencil aria-hidden />} onClick={() => setEditing(true)} /> : null}
            {actions}
          </div>
        ) : null}
      </div>
    </article>
  );
});
