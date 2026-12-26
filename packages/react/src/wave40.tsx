'use client';

import * as React from 'react';
import {
  createFilterBuilderMachine,
  createFloatingPanelMachine,
  type FilterBuilderProps,
  type FloatingPanelProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface FloatingPanelComponentProps extends FloatingPanelProps {
  title: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Ark UI-inspired draggable/stageable `FloatingPanel` (`default | minimized | maximized`).
 */
export function FloatingPanel({
  title,
  children,
  className,
  ...machineProps
}: FloatingPanelComponentProps): React.ReactElement | null {
  const [snapshot, send] = useMachine(createFloatingPanelMachine, machineProps);
  if (!snapshot.open) return null;

  return (
    <section
      role="dialog"
      aria-label={title}
      data-scope="floating-panel"
      data-part="root"
      data-stage={snapshot.stage}
      style={{
        insetInlineStart: `${snapshot.rect.x}px`,
        insetBlockStart: `${snapshot.rect.y}px`,
        inlineSize: `${snapshot.rect.width}px`,
        blockSize: snapshot.stage === 'minimized' ? 'auto' : `${snapshot.rect.height}px`,
      }}
      className={className}
    >
      <header data-part="header">
        <h3 data-part="title">{title}</h3>
        <div data-part="actions">
          {snapshot.stage === 'minimized' || snapshot.stage === 'maximized' ? (
            <button type="button" data-part="restore" onClick={() => send({ type: 'RESTORE' })}>
              Restore
            </button>
          ) : (
            <>
              <button type="button" data-part="minimize" onClick={() => send({ type: 'MINIMIZE' })}>
                Minimize
              </button>
              <button type="button" data-part="maximize" onClick={() => send({ type: 'MAXIMIZE' })}>
                Maximize
              </button>
            </>
          )}
          <button type="button" data-part="close" onClick={() => send({ type: 'CLOSE' })}>
            Close
          </button>
        </div>
      </header>
      {snapshot.stage !== 'minimized' ? <div data-part="body">{children}</div> : null}
    </section>
  );
}

export interface FilterBuilderComponentProps extends FilterBuilderProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Structured query-chip `FilterBuilder` with undo-remove and URL-safe query serialization.
 */
export function FilterBuilder({
  ariaLabel = 'Active filters',
  className,
  ...machineProps
}: FilterBuilderComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createFilterBuilderMachine, machineProps);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-scope="filter-builder"
      data-part="root"
      className={className}
    >
      <div data-part="chips">
        {snapshot.rules.map((rule) => (
          <span key={rule.id} data-part="chip">
            <span>{rule.field}</span>
            <span>{rule.operator}</span>
            <strong>{rule.value}</strong>
            <button
              type="button"
              data-part="remove"
              aria-label={`Remove ${rule.field} filter`}
              onClick={() => send({ type: 'REMOVE_RULE', id: rule.id })}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div data-part="actions">
        {snapshot.canUndo ? (
          <button type="button" data-part="undo" onClick={() => send({ type: 'UNDO_REMOVE' })}>
            Undo
          </button>
        ) : null}
        {snapshot.count > 0 ? (
          <button type="button" data-part="clear" onClick={() => send({ type: 'CLEAR_ALL' })}>
            Clear all
          </button>
        ) : null}
      </div>
    </div>
  );
}
