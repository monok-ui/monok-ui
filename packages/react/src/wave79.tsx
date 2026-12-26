'use client';

import * as React from 'react';
import { createDownloadDescriptor } from '@monok-ui/core';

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
