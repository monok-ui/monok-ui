'use client';

import * as React from 'react';
import { formatDurationMs, parseRetryAfterMs, quotePosixArg, quotePowerShellArg } from '@monok-ui/core';

export interface RetryAfterBannerProps {
  headerValue: string;
  nowEpochMs?: number;
  className?: string;
}

export function RetryAfterBanner({
  headerValue,
  nowEpochMs,
  className,
}: RetryAfterBannerProps): React.ReactElement {
  const waitMs = parseRetryAfterMs(headerValue, { nowEpochMs });
  const text =
    waitMs === null
      ? 'Rate limited — retry shortly'
      : waitMs === 0
        ? 'Ready to retry now'
        : `Rate limited — retry in ${formatDurationMs(waitMs)}`;
  return (
    <div role="status" data-scope="retry-after" data-part="root" data-wait-ms={waitMs ?? ''} className={className}>
      {text}
    </div>
  );
}

export interface ShellSnippetBlockProps {
  command: string;
  arg: string;
  shell?: 'posix' | 'powershell';
  className?: string;
}

export function ShellSnippetBlock({
  command,
  arg,
  shell = 'posix',
  className,
}: ShellSnippetBlockProps): React.ReactElement {
  const quoted = shell === 'powershell' ? quotePowerShellArg(arg) : quotePosixArg(arg);
  return (
    <code data-scope="shell-snippet" data-part="root" data-shell={shell} className={className}>
      {`${command} ${quoted}`}
    </code>
  );
}
