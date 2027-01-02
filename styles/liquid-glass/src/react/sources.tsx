"use client";

import { hostOf, safeUrl } from "@monok-ui/ai";
import { BookOpen, ChevronDown } from "lucide-react";
import { forwardRef, useId, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { Fold } from "./internal/fold.js";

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

/** The pages behind an answer, folded under a quiet heading and laid out as cards on paper. */
export const Sources: ForwardRefExoticComponent<SourcesProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  SourcesProps
>(function Sources({ sources, title, open: controlledOpen, defaultOpen = false, onOpenChange, labels, className, ...props }, ref) {
  const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);
  const panelId = useId();
  const label = { ...MESSAGES, ...labels };

  if (sources.length === 0) return null;

  return (
    <div
      ref={ref}
      className={cx("mk-glass mk-glass-sources", className)}
      data-open={open ? "" : undefined}
      {...props}
    >
      <button
        type="button"
        className="mk-glass-sources-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <BookOpen className="mk-glass-sources-icon" aria-hidden />
        <span className="mk-glass-sources-label">{title ?? label.sources(sources.length)}</span>
        <ChevronDown className="mk-glass-sources-chevron" aria-hidden />
      </button>
      <Fold id={panelId} open={open} className="mk-glass-sources-body">
        <div className="mk-glass-sources-grid-wrap">
          <ul className="mk-glass-sources-list">
            {sources.map((item) => {
              const href = item.url ? safeUrl(item.url) : null;
              const host = item.url ? hostOf(item.url) : "";
              const displayTitle = item.title ?? (host || item.id);
              const content = (
                <>
                  <span className="mk-glass-sources-badge">{item.icon ?? <span className="mk-glass-sources-id">{item.id}</span>}</span>
                  <span className="mk-glass-sources-text">
                    <span className="mk-glass-sources-title">{displayTitle}</span>
                    {host ? <span className="mk-glass-sources-host">{host}</span> : null}
                    {item.description ? <span className="mk-glass-sources-description">{item.description}</span> : null}
                  </span>
                </>
              );

              return (
                <li key={item.id} className="mk-glass-sources-item">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mk-glass-sources-card"
                      aria-label={label.source(item.id, item.title ?? (host || undefined))}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="mk-glass-sources-card">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Fold>
    </div>
  );
});
