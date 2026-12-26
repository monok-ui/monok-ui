'use client';

import React, { useEffect, useId, type ReactNode } from 'react';
import {
  createCollapsibleMachine,
  createDialogMachine,
  createRatingMachine,
  type CollapsibleProps as CoreCollapsibleProps,
  type DialogProps as CoreDialogProps,
  type RatingProps as CoreRatingProps,
} from '@monok-ui/core';
import { bindDialogDocumentEffects } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './breadcrumb.js';
export * from './pagination.js';

export function Rating({
  ariaLabel = 'Rating',
  className,
  ...coreProps
}: CoreRatingProps & { ariaLabel?: string; className?: string }) {
  const [snapshot, send] = useMachine(createRatingMachine, coreProps);
  const stars = Array.from({ length: snapshot.max }, (_, idx) => idx + 1);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-scope="rating"
      data-part="root"
      className={className}
      onPointerLeave={() => send({ type: 'HOVER', value: null })}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          send({ type: 'STEP', direction: 'inc' });
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          send({ type: 'STEP', direction: 'dec' });
        } else if (e.key === 'Home') {
          e.preventDefault();
          send({ type: 'SET_BOUND', bound: 'min' });
        } else if (e.key === 'End') {
          e.preventDefault();
          send({ type: 'SET_BOUND', bound: 'max' });
        }
      }}
    >
      {stars.map((star) => {
        const filled = snapshot.displayValue >= star;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-label={`${star} star`}
            aria-checked={Math.round(snapshot.value) === star}
            disabled={snapshot.disabled}
            data-scope="rating"
            data-part="star"
            data-filled={filled ? 'true' : 'false'}
            onPointerEnter={() => send({ type: 'HOVER', value: star })}
            onClick={() => send({ type: 'SET', value: star })}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

export function Collapsible({
  trigger,
  children,
  ...coreProps
}: CoreCollapsibleProps & { trigger: ReactNode; children?: ReactNode }) {
  const panelId = useId();
  const [snapshot, send] = useMachine(createCollapsibleMachine, coreProps);

  return (
    <div data-scope="collapsible" data-part="root" data-state={snapshot.open ? 'open' : 'closed'}>
      <button
        type="button"
        aria-expanded={snapshot.open}
        aria-controls={panelId}
        disabled={snapshot.disabled}
        onClick={() => send({ type: 'TOGGLE' })}
        style={{ border: 0, background: 'transparent', padding: 0, font: 'inherit', cursor: 'pointer', color: 'inherit' }}
      >
        {trigger}
      </button>
      {snapshot.present ? (
        <div id={panelId} data-scope="collapsible" data-part="content">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function Drawer({
  side = 'right',
  title,
  children,
  ...coreProps
}: CoreDialogProps & { side?: 'left' | 'right'; title?: ReactNode; children?: ReactNode }) {
  const layerId = useId();
  const [snapshot, send] = useMachine(createDialogMachine, coreProps);

  useEffect(() => {
    return bindDialogDocumentEffects({
      id: `mk-drawer-${layerId}`,
      open: snapshot.open,
      closeOnEscape: coreProps.closeOnEscape ?? true,
      onEscape: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
  }, [layerId, snapshot.open, coreProps.closeOnEscape, send]);

  if (!snapshot.present) return null;

  return (
    <div
      data-scope="dialog"
      data-part="backdrop"
      data-state={snapshot.state}
      onClick={(e) => {
        if (e.target === e.currentTarget) send({ type: 'REQUEST_CLOSE', reason: 'backdrop' });
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        data-scope="drawer"
        data-part="panel"
        data-side={side}
      >
        {title ? <h2 style={{ margin: '0 0 12px 0', fontSize: 17, fontWeight: 700 }}>{title}</h2> : null}
        {children}
      </aside>
    </div>
  );
}
