'use client';

import * as React from 'react';
import {
  auditCspPolicy,
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

export interface SeparatorProps {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
  className?: string;
}

export function Separator({
  orientation = 'horizontal',
  decorative = false,
  className,
}: SeparatorProps): React.ReactElement {
  const sem = resolveSeparatorSemantics({ orientation, decorative });
  return (
    <div
      role={sem.role}
      aria-orientation={sem.ariaOrientation}
      data-scope="separator"
      data-part="root"
      data-orientation={sem.orientation}
      data-decorative={sem.decorative ? 'true' : 'false'}
      className={className}
    />
  );
}

export interface CspAuditBadgeProps {
  policy: string;
  className?: string;
}

export function CspAuditBadge({ policy, className }: CspAuditBadgeProps): React.ReactElement {
  const report = auditCspPolicy(policy);
  return (
    <span
      data-scope="csp-policy"
      data-part="root"
      data-safe={report.isStrictSafe ? 'true' : 'false'}
      className={className}
    >
      {report.isStrictSafe ? 'CSP strict' : `CSP ${report.findings.length} issue(s)`}
    </span>
  );
}
