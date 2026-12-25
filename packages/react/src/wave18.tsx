'use client';

import * as React from 'react';
import { normalizeErrorSummary, type ErrorSummaryItem } from '@monok-ui/core';
import { focusFieldById } from '@monok-ui/dom';

export interface MkErrorSummaryProps {
  errors: ErrorSummaryItem[];
  title?: string;
  autoFocus?: boolean;
  className?: string;
  onSelectField?: (fieldId: string) => void;
}

/**
 * GOV.UK-pattern accessible form ErrorSummary (`role="alert"`, `tabIndex={-1}`).
 * Clicking or activating an entry scrolls to and focuses the offending field ID.
 */
export function MkErrorSummary({
  errors,
  title = 'There is a problem',
  autoFocus = true,
  className,
  onSelectField,
}: MkErrorSummaryProps): React.ReactElement | null {
  const valid = React.useMemo(() => normalizeErrorSummary(errors), [errors]);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (autoFocus && valid.length > 0) {
      rootRef.current?.focus();
    }
  }, [autoFocus, valid.length]);

  if (valid.length === 0) return null;

  return (
    <div
      ref={rootRef}
      data-scope="error-summary"
      data-part="root"
      role="alert"
      aria-labelledby="mk-error-summary-title"
      tabIndex={-1}
      className={className}
    >
      <h2 id="mk-error-summary-title" data-part="title">
        {title}
      </h2>
      <ul data-part="list">
        {valid.map((item) => (
          <li key={`${item.fieldId}:${item.message}`} data-part="item">
            <a
              href={`#${item.fieldId}`}
              data-part="link"
              onClick={(e) => {
                e.preventDefault();
                focusFieldById(item.fieldId);
                onSelectField?.(item.fieldId);
              }}
            >
              {item.label ? `${item.label}: ${item.message}` : item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
