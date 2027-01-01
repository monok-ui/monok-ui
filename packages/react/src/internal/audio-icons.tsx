'use client';

import * as React from 'react';
import { MEDIA_ICON_PATHS } from '@monok-ui/dom';

const icon = (path: string) =>
  function MediaIcon(): React.ReactElement {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    );
  };

export const PlayIcon = icon(MEDIA_ICON_PATHS.play);
export const PauseIcon = icon(MEDIA_ICON_PATHS.pause);
export const PreviousIcon = icon(MEDIA_ICON_PATHS.previous);
export const NextIcon = icon(MEDIA_ICON_PATHS.next);
