'use client';

import * as React from 'react';
import { compareSemver2, parseSemver2 } from '@monok-ui/core';

export interface VersionBadgeProps {
  version: string;
  className?: string;
}

export function VersionBadge({ version, className }: VersionBadgeProps): React.ReactElement {
  const parsed = parseSemver2(version);
  const label = parsed
    ? `Version ${parsed.core}${parsed.isPrerelease ? `-${parsed.prerelease.join('.')} (pre-release)` : ' (stable)'}`
    : `Invalid version ${version}`;
  return (
    <span
      data-scope="version-badge"
      data-part="root"
      data-prerelease={parsed?.isPrerelease ? 'true' : 'false'}
      aria-label={label}
      className={className}
    >
      <span>{parsed ? `${parsed.core}${parsed.isPrerelease ? `-${parsed.prerelease.join('.')}` : ''}` : version}</span>
      {parsed?.build ? <span data-part="build">+{parsed.build}</span> : null}
    </span>
  );
}

export interface UpdateBannerProps {
  currentVersion: string;
  targetVersion: string;
  className?: string;
}

export function UpdateBanner({
  currentVersion,
  targetVersion,
  className,
}: UpdateBannerProps): React.ReactElement {
  const cmp = compareSemver2(currentVersion, targetVersion);
  const direction = cmp === null ? 'unknown' : cmp < 0 ? 'upgrade' : cmp > 0 ? 'downgrade' : 'same';
  const text =
    direction === 'upgrade'
      ? `Update available: ${currentVersion} → ${targetVersion}`
      : direction === 'downgrade'
        ? `Downgrade warning: ${currentVersion} → ${targetVersion}`
        : direction === 'same'
          ? `Up to date (${currentVersion})`
          : `Unrecognized version comparison (${currentVersion} / ${targetVersion})`;
  return (
    <div role="status" data-scope="update-banner" data-part="root" data-direction={direction} className={className}>
      {text}
    </div>
  );
}
