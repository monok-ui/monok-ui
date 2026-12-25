'use client';

import React, { useId, type ReactNode } from 'react';
import {
  createPopoverMachine,
  createProgressMachine,
  createTooltipMachine,
  type PopoverProps as CorePopoverProps,
  type ProgressProps as CoreProgressProps,
  type TooltipProps as CoreTooltipProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export function Progress({
  ariaLabel = 'Progress',
  className,
  ...coreProps
}: CoreProgressProps & { ariaLabel?: string; className?: string }) {
  const [snapshot] = useMachine(createProgressMachine, coreProps);
  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={snapshot.min}
      aria-valuemax={snapshot.max}
      aria-valuenow={snapshot.indeterminate ? undefined : snapshot.value ?? undefined}
      data-scope="progress"
      data-part="root"
      data-indeterminate={snapshot.indeterminate ? 'true' : undefined}
      className={className}
    >
      <div
        data-scope="progress"
        data-part="indicator"
        style={{ width: snapshot.indeterminate ? '40%' : `${snapshot.percent ?? 0}%` }}
      />
    </div>
  );
}

export function Avatar({
  src,
  alt = '',
  fallback,
  size = 36,
  className,
}: {
  src?: string;
  alt?: string;
  fallback: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      data-scope="avatar"
      data-part="root"
      className={className}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {src ? (
        <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span>{fallback}</span>
      )}
    </span>
  );
}

export function AlertBanner({
  tone = 'neutral',
  title,
  description,
  action,
  className,
}: {
  tone?: 'neutral' | 'info' | 'success';
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div role="status" data-scope="alert" data-part="root" data-tone={tone} className={className}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: 13.5 }}>{title}</strong>
        {description ? (
          <span style={{ display: 'block', marginTop: 2, opacity: 0.78 }}>{description}</span>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Tooltip({
  content,
  children,
  ...coreProps
}: CoreTooltipProps & { content: ReactNode; children?: ReactNode }) {
  const tipId = useId();
  const [snapshot, send] = useMachine(createTooltipMachine, coreProps);

  return (
    <span
      data-scope="tooltip"
      data-part="root"
      style={{ position: 'relative', display: 'inline-flex' }}
      aria-describedby={snapshot.open ? tipId : undefined}
      onPointerEnter={() => send({ type: 'POINTER_ENTER' })}
      onPointerLeave={() => send({ type: 'POINTER_LEAVE' })}
      onFocus={() => send({ type: 'FOCUS' })}
      onBlur={() => send({ type: 'BLUR' })}
      onKeyDown={(e) => {
        if (isImeComposing(e.nativeEvent)) return;
        if (e.key === 'Escape') send({ type: 'ESCAPE' });
      }}
    >
      {children}
      {snapshot.open ? (
        <span id={tipId} role="tooltip" data-scope="tooltip" data-part="content">
          {content}
        </span>
      ) : null}
    </span>
  );
}

export function Popover({
  trigger,
  children,
  ...coreProps
}: CorePopoverProps & { trigger: ReactNode; children?: ReactNode }) {
  const contentId = useId();
  const [snapshot, send] = useMachine(createPopoverMachine, coreProps);

  return (
    <div
      data-scope="popover"
      data-part="root"
      style={{ position: 'relative', display: 'inline-flex' }}
      onKeyDown={(e) => {
        if (isImeComposing(e.nativeEvent)) return;
        if (e.key === 'Escape' && snapshot.open) {
          e.preventDefault();
          send({ type: 'CLOSE' });
        }
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={snapshot.open}
        aria-controls={contentId}
        onClick={() => send({ type: 'TOGGLE' })}
      >
        {trigger}
      </div>
      {snapshot.present ? (
        <div id={contentId} role="dialog" data-scope="popover" data-part="content">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function Steps({
  items,
  currentIndex,
}: {
  items: Array<{ id: string; label: string }>;
  currentIndex: number;
}) {
  return (
    <ol
      data-scope="steps"
      data-part="root"
      style={{ listStyle: 'none', padding: 0, margin: 0, flexWrap: 'wrap' }}
    >
      {items.map((item, idx) => {
        const state = idx < currentIndex ? 'done' : idx === currentIndex ? 'active' : 'pending';
        return (
          <li
            key={item.id}
            aria-current={idx === currentIndex ? 'step' : undefined}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
          >
            <span data-scope="steps" data-part="dot" data-state={state}>
              {state === 'done' ? '✓' : idx + 1}
            </span>
            <span style={{ fontSize: 13, fontWeight: state === 'active' ? 600 : 500 }}>
              {item.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
