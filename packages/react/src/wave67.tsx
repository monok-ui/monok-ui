'use client';

import * as React from 'react';
import { resolveExternalLinkRel } from '@monok-ui/core';

export interface ExternalLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  stripReferrer?: boolean;
  ugc?: boolean;
}

export function ExternalLink({
  target = '_blank',
  rel,
  stripReferrer = false,
  ugc = false,
  children,
  ...rest
}: ExternalLinkProps): React.ReactElement {
  return (
    <a
      data-scope="external-link"
      data-part="root"
      target={target}
      rel={resolveExternalLinkRel({ target, existingRel: rel, stripReferrer, ugc })}
      {...rest}
    >
      {children}
    </a>
  );
}
