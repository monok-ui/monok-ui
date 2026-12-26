'use client';

import * as React from 'react';
import { createDownloadDescriptor, parseVaryHeader } from '@monok-ui/core';

export interface VaryHeaderBadgeProps {
  header: string;
  className?: string;
}

export function VaryHeaderBadge({
  header,
  className,
}: VaryHeaderBadgeProps): React.ReactElement {
  const parsed = parseVaryHeader(header);
  const state = !parsed ? 'invalid' : parsed.wildcard ? 'wildcard' : parsed.headers.length === 0 ? 'empty' : 'valid';
  const label = !parsed
    ? 'Invalid Vary'
    : parsed.wildcard
      ? 'Vary: *'
      : parsed.headers.length === 0
        ? 'Vary: (none)'
        : `Vary: ${parsed.headers.join(', ')}`;
  return (
    <span
      data-scope="vary-header"
      data-part="root"
      data-state={state}
      className={className}
    >
      {label}
    </span>
  );
}

export interface DownloadButtonProps {
  fileName: string;
  mimeType?: string;
  href?: string;
  label?: string;
  className?: string;
}

export function DownloadButton({
  fileName,
  mimeType = 'application/octet-stream',
  href,
  label,
  className,
}: DownloadButtonProps): React.ReactElement {
  const desc = createDownloadDescriptor(fileName, mimeType);
  return (
    <a
      data-scope="download-trigger"
      data-part="root"
      data-valid={desc.valid ? 'true' : 'false'}
      data-mime={desc.mimeType}
      download={desc.fileName}
      href={href ?? undefined}
      className={className}
    >
      {label ?? `Download ${desc.fileName}`}
    </a>
  );
}
