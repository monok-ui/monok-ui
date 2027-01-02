"use client";

import { useFollowScroll } from "@monok-ui/ai/react";
import { ArrowDown } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef, useState, type CSSProperties, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { Button } from "./button.js";
import { cx } from "./internal/cx.js";
import { useLayout } from "./internal/layout.js";
import { ScrollArea } from "./scroll-area.js";

export type ConversationLabels = Pick<typeof MESSAGES, "conversation" | "toEnd">;

export interface ConversationProps extends HTMLAttributes<HTMLDivElement> {
  /** The messages. */
  children?: ReactNode;
  /** Lies over its foot, such as a Composer. The messages pass behind it. */
  footer?: ReactNode;
  /** An answer is being written: screen readers wait for the end of it before they read it out. */
  busy?: boolean;
  /** Replaces built-in text of this component. */
  labels?: Partial<ConversationLabels>;
}

/**
 * A conversation that scrolls. It stays at its end while an answer grows, lets go as soon as the
 * reader scrolls up, and then shows a button that leads back. It fills the height it's given. The
 * ref is the view's that scrolls.
 */
export const Conversation: ForwardRefExoticComponent<ConversationProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ConversationProps
>(function Conversation({ children, footer, busy = false, labels, className, style, "aria-label": ariaLabel, ...props }, ref) {
  const label = { ...MESSAGES, ...labels };
  const view = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => view.current!, []);
  const { scrollerRef, contentRef, atEnd, scrollToEnd } = useFollowScroll('.mk-glass-message[data-from="user"]');
  useLayout(() => {
    scrollerRef(view.current);
    return () => {
      scrollerRef(null);
    };
  }, [scrollerRef]);

  // How much of its foot the footer covers.
  const foot = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(0);
  useLayout(() => {
    const element = foot.current;
    if (!element) {
      setCovered(0);
      return;
    }
    const measure = () => setCovered(element.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [footer == null]);
  const followed = useRef(atEnd);
  useLayout(() => {
    followed.current = atEnd;
  });
  useLayout(() => {
    if (followed.current) scrollToEnd("instant");
  }, [covered, scrollToEnd]);

  return (
    <div className={cx("mk-glass mk-glass-conversation", className)} style={{ ...style, "--mk-glass-conversation-foot": `${covered}px` } as CSSProperties}>
      <ScrollArea ref={view} foot={covered || undefined} role="log" aria-label={ariaLabel ?? label.conversation} aria-busy={busy || undefined} tabIndex={0} {...props}>
        <div ref={contentRef} className="mk-glass-conversation-content">
          {children}
        </div>
      </ScrollArea>
      <div className="mk-glass-conversation-end" data-shown={atEnd ? undefined : ""}>
        <Button
          size="md"
          icon={<ArrowDown aria-hidden />}
          aria-label={label.toEnd}
          tabIndex={atEnd ? -1 : undefined}
          aria-hidden={atEnd || undefined}
          onClick={() => {
            scrollToEnd();
            // The button goes away, and the keyboard goes on from the messages.
            view.current?.focus({ preventScroll: true });
          }}
        />
      </div>
      {footer == null ? null : (
        <div ref={foot} className="mk-glass-conversation-foot">
          {footer}
        </div>
      )}
    </div>
  );
});
