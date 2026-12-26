'use client';

import * as React from 'react';
import {
  createListboxMachine,
  createQrCardMachine,
  type ListboxProps,
  type QrCardProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface ListboxComponentProps extends ListboxProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Standalone keyboard-navigable `Listbox` supporting single/multi selection, Shift range, and Ctrl/Cmd+A.
 */
export function Listbox({
  ariaLabel = 'Options',
  className,
  ...machineProps
}: ListboxComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createListboxMachine, machineProps);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isImeComposing(event.nativeEvent)) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      send({ type: 'MOVE', direction: 'next', shiftKey: event.shiftKey });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      send({ type: 'MOVE', direction: 'prev', shiftKey: event.shiftKey });
    } else if (event.key === 'Home') {
      event.preventDefault();
      send({ type: 'MOVE', direction: 'first', shiftKey: event.shiftKey });
    } else if (event.key === 'End') {
      event.preventDefault();
      send({ type: 'MOVE', direction: 'last', shiftKey: event.shiftKey });
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      send({ type: 'TOGGLE' });
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      send({ type: 'SELECT_ALL' });
    }
  };

  return (
    <div
      role="listbox"
      aria-label={ariaLabel}
      aria-multiselectable={snapshot.selectionMode === 'multiple' ? 'true' : undefined}
      tabIndex={0}
      data-scope="listbox"
      data-part="root"
      className={className}
      onKeyDown={handleKeyDown}
    >
      {snapshot.items.map((item) => {
        const selected = snapshot.selectedIds.includes(item.id);
        const active = snapshot.activeId === item.id;
        return (
          <div
            key={item.id}
            role="option"
            aria-selected={selected}
            aria-disabled={item.disabled ? 'true' : undefined}
            data-part="option"
            data-selected={selected ? 'true' : undefined}
            data-active={active ? 'true' : undefined}
            onClick={() => send({ type: 'TOGGLE', id: item.id })}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}

export interface QrCardComponentProps extends QrCardProps {
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Container/lifecycle wrapper for QR/pass verification slots (expiry, refresh, brightness boost).
 */
export function QrCard({
  title = 'Verification Pass',
  children,
  className,
  ...machineProps
}: QrCardComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createQrCardMachine, machineProps);

  return (
    <section
      data-scope="qr-card"
      data-part="root"
      data-status={snapshot.status}
      className={className}
    >
      <header data-part="header">
        <span data-part="title">{title}</span>
        {snapshot.remainingSeconds > 0 ? (
          <span data-part="ttl">{snapshot.remainingSeconds}s</span>
        ) : null}
      </header>
      <div data-part="slot">{children}</div>
      <div data-part="actions">
        <button
          type="button"
          data-part="boost"
          aria-pressed={snapshot.brightnessBoosted}
          onClick={() => send({ type: 'TOGGLE_BOOST' })}
        >
          {snapshot.brightnessBoosted ? 'Restore Brightness' : 'Boost Brightness'}
        </button>
        <button
          type="button"
          data-part="refresh"
          onClick={() => send({ type: 'REQUEST_REFRESH' })}
        >
          Refresh
        </button>
      </div>
    </section>
  );
}
