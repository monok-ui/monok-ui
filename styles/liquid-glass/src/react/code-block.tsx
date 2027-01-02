"use client";

import type { CodeLine } from "@monok-ui/ai/highlight";
import { useCopy, useHighlight } from "@monok-ui/ai/react";
import { Check, Copy, X } from "lucide-react";
import { forwardRef, memo, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { cx } from "./internal/cx.js";
import { QuietButton } from "./internal/quiet.js";

export type CodeBlockLabels = Pick<typeof MESSAGES, "code" | "copy" | "copied" | "copyFailed">;

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children" | "onCopy"> {
  /** The code. It may still be growing. */
  code: string;
  /** What it's written in, such as `ts` or `python`. One that isn't known is shown without colours. */
  language?: string;
  /** Shown above it in place of the language, such as the name of a file. */
  title?: ReactNode;
  /** More buttons, before the one that copies. */
  actions?: ReactNode;
  /** Shows the button that copies it. Default true. */
  copyable?: boolean;
  /** Called once it's copied. */
  onCopy?: (code: string) => void;
  /** Replaces built-in text of this component. */
  labels?: Partial<CodeBlockLabels>;
}

// A line that hasn't changed isn't drawn again while the code is still being written.
const Line = /* @__PURE__ */ memo(function Line({ tokens }: { tokens: CodeLine }) {
  return (
    <span>
      {tokens.map((token, i) => (token.kind === "plain" ? token.text : <span key={i} data-kind={token.kind}>{token.text}</span>))}
      {"\n"}
    </span>
  );
});

/** Code, in colours, with a button that copies it. It may still be growing. */
export const CodeBlock: ForwardRefExoticComponent<CodeBlockProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  CodeBlockProps
>(function CodeBlock({ code, language = "", title, actions, copyable = true, onCopy, labels, className, ...props }, ref) {
  const text = { ...MESSAGES, ...labels };
  const lines = useHighlight(code, language);
  const [copied, copy] = useCopy(onCopy);
  const said = copied === "copied" ? text.copied : copied === "failed" ? text.copyFailed : "";
  return (
    <div ref={ref} className={cx("mk-glass mk-glass-code", className)} {...props}>
      <div className="mk-glass-code-bar">
        <span className="mk-glass-code-title">{title ?? (language || text.code)}</span>
        {actions}
        {copyable ? (
          <QuietButton
            label={said || text.copy}
            data-state={copied}
            icon={copied === "copied" ? <Check aria-hidden /> : copied === "failed" ? <X aria-hidden /> : <Copy aria-hidden />}
            onClick={() => void copy(code)}
          />
        ) : null}
        <span role="status" className="mk-glass-unseen">{said}</span>
      </div>
      {/* Code reads from left to right in every language, and the keyboard can scroll it. */}
      <pre dir="ltr" tabIndex={0} role="group" aria-label={typeof title === "string" ? title : language || text.code}>
        <code>{lines.map((tokens, i) => <Line key={i} tokens={tokens} />)}</code>
      </pre>
    </div>
  );
});
