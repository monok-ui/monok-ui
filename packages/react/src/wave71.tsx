'use client';

import * as React from 'react';
import {
  createDrawerModeMachine,
  type OverlayModality,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface ResponsiveOverlayFrameProps {
  open: boolean;
  viewportWidth: number;
  breakpointPx?: number;
  modality?: OverlayModality;
  reducedMotion?: boolean;
  title: string;
  className?: string;
  children?: React.ReactNode;
}

export function ResponsiveOverlayFrame({
  open,
  viewportWidth,
  breakpointPx = 768,
  modality = 'modal',
  reducedMotion = false,
  title,
  className,
  children,
}: ResponsiveOverlayFrameProps): React.ReactElement | null {
  const [snapshot] = useMachine(
    () => createDrawerModeMachine({ open, viewportWidth, breakpointPx, modality, reducedMotion }),
    { open, viewportWidth, breakpointPx, modality, reducedMotion },
  );

  if (!snapshot.open) return null;

  return (
    <div
      data-scope="drawer-mode"
      data-part="root"
      data-presentation={snapshot.presentation}
      data-modality={snapshot.modality}
      data-animation={snapshot.animationMode}
      role="dialog"
      aria-modal={snapshot.modality === 'modal' ? 'true' : undefined}
      aria-label={title}
      className={className}
    >
      {children}
    </div>
  );
}
