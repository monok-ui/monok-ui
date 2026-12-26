'use client';

import * as React from 'react';
import {
  parseHstsHeader,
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

export interface HstsStatusBadgeProps {
  header: string;
  className?: string;
}

export function HstsStatusBadge({
  header,
  className,
}: HstsStatusBadgeProps): React.ReactElement {
  const policy = parseHstsHeader(header);
  const status = !policy ? 'invalid' : policy.preloadEligible ? 'preload' : policy.maxAge > 0 ? 'active' : 'disabled';
  const label = !policy
    ? 'Invalid HSTS'
    : policy.preloadEligible
      ? `HSTS Preload (${policy.maxAge}s)`
      : `HSTS (${policy.maxAge}s)`;
  return (
    <span
      data-scope="hsts-header"
      data-part="root"
      data-status={status}
      data-preload={policy?.preloadEligible ? 'true' : 'false'}
      className={className}
    >
      {label}
    </span>
  );
}
