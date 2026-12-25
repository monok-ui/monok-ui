'use client';

import * as React from 'react';
import {
  computeProgressCircle,
  createDropZoneMachine,
  type DropZoneProps,
  type ProgressCircleInput,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface DropZoneComponentProps extends DropZoneProps {
  ariaLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Nested-safe React Aria / Ark UI-inspired `DropZone` preventing child `dragleave` flicker.
 */
export function DropZone({
  ariaLabel = 'File drop zone',
  className,
  children,
  ...machineProps
}: DropZoneComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createDropZoneMachine, machineProps);

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-scope="drop-zone"
      data-part="root"
      data-dragging={snapshot.isDragging ? 'true' : undefined}
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
      onDragEnter={(e) => {
        e.preventDefault();
        send({ type: 'DRAG_ENTER' });
      }}
      onDragOver={(e) => {
        e.preventDefault();
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        send({ type: 'DRAG_LEAVE' });
      }}
      onDrop={(e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer?.files ?? []).map((f) => ({
          name: f.name,
          type: f.type,
          size: f.size,
        }));
        send({ type: 'DROP', files });
      }}
    >
      {children}
    </div>
  );
}

export interface ProgressCircleComponentProps extends ProgressCircleInput {
  ariaLabel?: string;
  className?: string;
}

/**
 * Single scalar non-chart circular `role="progressbar"` ring indicator (`Ark UI` / `HeroUI`).
 */
export function ProgressCircle({
  ariaLabel = 'Progress',
  className,
  sizePx = 40,
  strokeWidthPx = 4,
  ...rest
}: ProgressCircleComponentProps): React.ReactElement {
  const g = computeProgressCircle({ ...rest, sizePx, strokeWidthPx });
  const size = Math.max(12, Number.isFinite(sizePx) ? sizePx : 40);
  const stroke = Math.max(1, Number.isFinite(strokeWidthPx) ? strokeWidthPx : 4);

  return (
    <svg
      role={g.role}
      aria-label={ariaLabel}
      aria-valuemin={g.min}
      aria-valuemax={g.max}
      aria-valuenow={g.valueNow}
      data-scope="progress-circle"
      data-part="root"
      data-indeterminate={g.indeterminate ? 'true' : undefined}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      <circle
        data-part="track"
        cx={g.center}
        cy={g.center}
        r={g.radius}
        fill="none"
        strokeWidth={stroke}
      />
      <circle
        data-part="range"
        cx={g.center}
        cy={g.center}
        r={g.radius}
        fill="none"
        strokeWidth={stroke}
        strokeDasharray={g.circumference}
        strokeDashoffset={g.strokeDashoffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${g.center} ${g.center})`}
      />
    </svg>
  );
}
