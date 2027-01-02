"use client";

import { formatToolValue, isToolCallBusy, needsAttention, type ToolCallStatus } from "@monok-ui/ai";
import { Ban, Check, ChevronDown, CircleAlert, ShieldQuestionMark, Wrench } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";

import { MESSAGES } from "../shared/messages.js";
import { Button } from "./button.js";
import { CodeBlock } from "./code-block.js";
import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { Fold } from "./internal/fold.js";
import { Spinner } from "./spinner.js";

export type ToolCallLabels = Pick<
  typeof MESSAGES,
  "toolPreparing" | "toolApproval" | "toolRunning" | "toolDone" | "toolError" | "toolDenied" | "toolInput" | "toolOutput" | "allow" | "deny"
>;

export interface ToolCallProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The name of the tool, such as `get_weather`. */
  name: string;
  /** In place of the name, for readers: `Look up the weather`. */
  title?: ReactNode;
  /** Where the call is. `approval` asks the reader, `error` shows what went wrong. */
  status: ToolCallStatus;
  /** What the tool gets. Text is shown as it is, anything else as JSON. */
  input?: unknown;
  /** What the tool gave back, shown the same way. */
  output?: unknown;
  /** What went wrong. Shown with the status `error`, also while it is closed. */
  error?: ReactNode;
  /** In place of the wrench. */
  icon?: ReactNode;
  /** Ask the reader with the status `approval`. Both are needed for the buttons to show. */
  onApprove?: () => void;
  /** Called when the reader does not allow it. */
  onDeny?: () => void;
  /** Whether its input and result are shown. Closed by default. With `approval` the input is always shown: nobody should allow what they cannot see. */
  open?: boolean;
  /** Whether it is open at first. */
  defaultOpen?: boolean;
  /** Called with the new state when the reader opens or closes it. */
  onOpenChange?: (open: boolean) => void;
  /** Shows the result its own way, in place of `output`. */
  children?: ReactNode;
  /** Replaces built-in text of this component. */
  labels?: Partial<ToolCallLabels>;
}

const DECISION_COOLDOWN_MS = 500;

function statusInfo(status: ToolCallStatus, label: ToolCallLabels): { text: string; icon: ReactNode } {
  switch (status) {
    case "preparing":
      return { text: label.toolPreparing, icon: <Spinner size="sm" aria-hidden className="mk-glass-tool-call-spinner" /> };
    case "running":
      return { text: label.toolRunning, icon: <Spinner size="sm" aria-hidden className="mk-glass-tool-call-spinner" /> };
    case "approval":
      return { text: label.toolApproval, icon: <ShieldQuestionMark aria-hidden /> };
    case "done":
      return { text: label.toolDone, icon: <Check aria-hidden /> };
    case "error":
      return { text: label.toolError, icon: <CircleAlert aria-hidden /> };
    case "denied":
      return { text: label.toolDenied, icon: <Ban aria-hidden /> };
  }
}

function ValueBlock({ title, value }: { title: string; value: unknown }) {
  const isText = typeof value === "string";
  return <CodeBlock title={title} language={isText ? undefined : "json"} code={formatToolValue(value)} />;
}

/** One call of a tool: its name, what it's doing, and its input and result on a sheet of paper. */
export const ToolCall: ForwardRefExoticComponent<ToolCallProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ToolCallProps
>(function ToolCall(
  {
    name,
    title,
    status,
    input,
    output,
    error,
    icon,
    onApprove,
    onDeny,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    children,
    labels,
    className,
    ...props
  },
  forwardedRef,
) {
  const label = { ...MESSAGES, ...labels };
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const headingButtonRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const decisionFocusedRef = useRef(false);
  const lastDecisionAtRef = useRef(-Infinity);
  useImperativeHandle(forwardedRef, () => rootRef.current!);

  const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);

  const isApproval = status === "approval";
  const hasInput = input !== undefined;
  const hasCustomOutput = children !== undefined && children !== null && children !== false;
  const hasOutput = hasCustomOutput || output !== undefined;
  const hasDetails = hasInput || hasOutput;
  const hasError = status === "error" && error !== undefined && error !== null && error !== false;
  const showActions = isApproval && onApprove !== undefined && onDeny !== undefined;
  const expandable = !isApproval && hasDetails;
  const { text: stateText, icon: stateIcon } = statusInfo(status, label);
  const busy = isToolCallBusy(status);

  // Move focus away cleanly if the approval buttons disappear while one had it.
  const prevShowActionsRef = useRef(showActions);
  useEffect(() => {
    const wasShowing = prevShowActionsRef.current;
    prevShowActionsRef.current = showActions;
    if (!wasShowing || showActions || !decisionFocusedRef.current) return;
    decisionFocusedRef.current = false;
    const active = document.activeElement;
    if (!active || active === document.body || rootRef.current?.contains(active)) {
      (headingButtonRef.current ?? rootRef.current)?.focus();
    }
  }, [showActions]);

  const decide = (callback: () => void) => {
    const now = Date.now();
    if (now - lastDecisionAtRef.current < DECISION_COOLDOWN_MS) return;
    lastDecisionAtRef.current = now;
    callback();
  };

  const headingContent = (
    <>
      <span className="mk-glass-tool-call-lead">{icon ?? <Wrench aria-hidden />}</span>
      <span className={cx("mk-glass-tool-call-title", title === undefined && "mk-glass-tool-call-name")}>{title ?? name}</span>
      <span className="mk-glass-tool-call-state" data-status={status}>
        {stateIcon}
        <span>{stateText}</span>
      </span>
      {expandable ? <ChevronDown className="mk-glass-tool-call-chevron" aria-hidden /> : null}
    </>
  );

  const liveName = typeof title === "string" ? title : name;

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className={cx("mk-glass mk-glass-tool-call", className)}
      data-status={status}
      data-open={expandable && open ? "" : undefined}
      aria-busy={busy || undefined}
      {...props}
    >
      {expandable ? (
        <button
          ref={headingButtonRef}
          type="button"
          className="mk-glass-tool-call-head"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
        >
          {headingContent}
        </button>
      ) : (
        <div className="mk-glass-tool-call-head">{headingContent}</div>
      )}

      <span role="status" className="mk-glass-unseen">
        {needsAttention(status) ? `${liveName}: ${stateText}` : ""}
      </span>

      {hasError ? (
        <div className="mk-glass-tool-call-error">
          <CircleAlert aria-hidden />
          <span>{error}</span>
        </div>
      ) : null}

      {isApproval ? (
        <>
          {hasInput ? (
            <div className="mk-glass-tool-call-section">
              <ValueBlock title={label.toolInput} value={input} />
            </div>
          ) : null}
          {showActions ? (
            <div
              ref={actionsRef}
              className="mk-glass-tool-call-actions"
              onFocusCapture={() => {
                decisionFocusedRef.current = true;
              }}
              onBlurCapture={(event) => {
                const next = event.relatedTarget as Node | null;
                if (!next || !actionsRef.current?.contains(next)) {
                  decisionFocusedRef.current = false;
                }
              }}
            >
              <Button size="sm" onClick={() => decide(onDeny)}>
                {label.deny}
              </Button>
              <Button size="sm" variant="filled" onClick={() => decide(onApprove)}>
                {label.allow}
              </Button>
            </div>
          ) : null}
        </>
      ) : expandable ? (
        <Fold id={panelId} open={open} className="mk-glass-tool-call-body">
          {hasInput ? (
            <div className="mk-glass-tool-call-section">
              <ValueBlock title={label.toolInput} value={input} />
            </div>
          ) : null}
          {hasOutput ? (
            <div className="mk-glass-tool-call-section">
              {hasCustomOutput ? (
                <div className="mk-glass-tool-call-output">
                  <div className="mk-glass-tool-call-output-label">{label.toolOutput}</div>
                  <div className="mk-glass-tool-call-custom">{children}</div>
                </div>
              ) : (
                <ValueBlock title={label.toolOutput} value={output} />
              )}
            </div>
          ) : null}
        </Fold>
      ) : null}
    </div>
  );
});
