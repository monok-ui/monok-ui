"use client";

import { ArrowUpRight } from "lucide-react";
import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { cx } from "./internal/cx.js";

export type SuggestionsLabels = Pick<typeof MESSAGES, "suggestions">;

export interface Suggestion {
  /** What is shown, and sent when there is no `value`. */
  label: string;
  /** What is sent, when it is more than the label. */
  value?: string;
  /** A line below the label. */
  description?: string;
  /** Before the label. */
  icon?: ReactNode;
}

export interface SuggestionsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  /** Texts, or objects when there is more to show. */
  items: readonly (string | Suggestion)[];
  /** Gets the `value`, or the label without one. */
  onSelect: (value: string) => void;
  /** `wrap` (default) sets them side by side, `list` one below the other. */
  layout?: "wrap" | "list";
  /** The buttons stay in reach for the keyboard, but do nothing. */
  disabled?: boolean;
  /** Replaces built-in text of this component. */
  labels?: Partial<SuggestionsLabels>;
}

/** Ready prompts to send with one press, side by side or stacked as a list. */
export const Suggestions: ForwardRefExoticComponent<SuggestionsProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  SuggestionsProps
>(function Suggestions(
  {
    items,
    onSelect,
    layout = "wrap",
    disabled = false,
    labels,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  },
  ref,
) {
  const label = { ...MESSAGES, ...labels };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : label.suggestions)}
      aria-labelledby={ariaLabelledBy}
      className={cx("mk-glass mk-glass-suggestions", className)}
      data-layout={layout}
      data-disabled={disabled ? "" : undefined}
      {...props}
    >
      <ul className="mk-glass-suggestions-list">
        {items.map((item, i) => {
          const entry = typeof item === "string" ? { label: item } : item;
          const described = entry.description !== undefined && entry.description !== "";
          return (
            <li key={`${entry.value ?? entry.label}-${i}`} className="mk-glass-suggestions-item">
              <button
                type="button"
                className="mk-glass-suggestions-button"
                data-described={described ? "" : undefined}
                aria-disabled={disabled || undefined}
                onClick={() => {
                  if (disabled) return;
                  onSelect(entry.value ?? entry.label);
                }}
              >
                {entry.icon ? <span className="mk-glass-suggestions-icon">{entry.icon}</span> : null}
                <span className="mk-glass-suggestions-text">
                  <span className="mk-glass-suggestions-label">{entry.label}</span>
                  {described ? <span className="mk-glass-suggestions-description">{entry.description}</span> : null}
                </span>
                {layout === "list" ? <ArrowUpRight className="mk-glass-suggestions-arrow" aria-hidden /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
});
