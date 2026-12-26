'use client';

import * as React from 'react';
import { encodeBase64UrlUtf8, validateCspNonce } from '@monok-ui/core';

export interface EncodedTokenPillProps {
  value: string;
  className?: string;
}

export function EncodedTokenPill({ value, className }: EncodedTokenPillProps): React.ReactElement {
  return (
    <code data-scope="encoded-token" data-part="root" className={className}>
      {encodeBase64UrlUtf8(value)}
    </code>
  );
}

export interface CspNonceBadgeProps {
  nonce: string | null | undefined;
  className?: string;
}

export function CspNonceBadge({ nonce, className }: CspNonceBadgeProps): React.ReactElement {
  const check = validateCspNonce(nonce);
  const label = check.isValid
    ? `Nonce valid (${check.rawByteLength * 8}-bit)`
    : `Nonce invalid (${check.reason})`;
  return (
    <span
      data-scope="csp-nonce"
      data-part="root"
      data-valid={check.isValid ? 'true' : 'false'}
      className={className}
    >
      {label}
    </span>
  );
}
