'use client';

import * as React from 'react';
import {
  splitHighlightSegments,
  type HighlightOptions,
} from '@monok-ui/core';

export interface HighlightTextProps extends HighlightOptions {
  text: string;
  query: string | readonly string[];
  className?: string;
}

export function HighlightText({
  text,
  query,
  caseSensitive = false,
  wholeWord = false,
  className,
}: HighlightTextProps): React.ReactElement {
  const segments = splitHighlightSegments(text, query, { caseSensitive, wholeWord });
  return (
    <span data-scope="highlight-match" data-part="root" className={className}>
      {segments.map((seg, i) =>
        seg.matched ? (
          <mark key={i} data-scope="highlight-match" data-part="mark">
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        ),
      )}
    </span>
  );
}
