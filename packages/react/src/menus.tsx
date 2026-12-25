'use client';

import React, { useEffect, useId, useRef, type ReactNode } from 'react';
import {
  createCalendarMachine,
  createComboboxMachine,
  createDialogMachine,
  createMenuMachine,
  type CalendarProps as CoreCalendarProps,
  type ComboboxProps as CoreComboboxProps,
  type DialogProps as CoreDialogProps,
  type MenuProps as CoreMenuProps,
} from '@monok-ui/core';
import { bindDialogDocumentEffects, isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

/**
 * Non-accidental destructive confirmation dialog (`role="alertdialog"`).
 * Locks backdrop click and Escape by default per WAI-ARIA / Radix AlertDialog spec.
 */
export interface AlertDialogProps extends Omit<CoreDialogProps, 'closeOnBackdrop' | 'closeOnEscape'> {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  onConfirm?: () => void;
  closeOnEscape?: boolean;
  children?: ReactNode;
}

export function AlertDialog({
  title,
  description,
  confirmLabel = '确认',
  cancelLabel = '取消',
  onConfirm,
  closeOnEscape = false,
  children,
  ...coreProps
}: AlertDialogProps) {
  const layerId = useId();
  const titleId = useId();
  const descId = useId();
  const [snapshot, send] = useMachine(createDialogMachine, {
    ...coreProps,
    closeOnBackdrop: false,
    closeOnEscape,
  });

  useEffect(() => {
    return bindDialogDocumentEffects({
      id: `mk-alertdlg-${layerId}`,
      open: snapshot.open,
      closeOnEscape,
      onEscape: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
  }, [layerId, snapshot.open, closeOnEscape, send]);

  if (!snapshot.present) return null;

  return (
    <div data-scope="dialog" data-part="backdrop" data-state={snapshot.state}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-scope="dialog"
        data-part="content"
        data-state={snapshot.state}
      >
        <h2 id={titleId} data-scope="dialog" data-part="title">
          {title}
        </h2>
        {description ? (
          <p id={descId} data-scope="dialog" data-part="description">
            {description}
          </p>
        ) : null}
        {children}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="surface"
            data-size="sm"
            onClick={() => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' })}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="primary"
            data-size="sm"
            onClick={() => {
              onConfirm?.();
              send({ type: 'REQUEST_CLOSE', reason: 'programmatic' });
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DropdownMenu({
  trigger,
  className,
  ...coreProps
}: CoreMenuProps & { trigger: ReactNode; className?: string }) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [snapshot, send] = useMachine(createMenuMachine, coreProps);

  useEffect(() => {
    if (!snapshot.open || typeof document === 'undefined') return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        send({ type: 'CLOSE' });
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [snapshot.open, send]);

  return (
    <div
      ref={rootRef}
      data-scope="menu"
      data-part="root"
      className={className}
      style={{ position: 'relative', display: 'inline-flex' }}
      onKeyDown={(e) => {
        if (isImeComposing(e)) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (!snapshot.open) send({ type: 'OPEN', focusFirst: true });
          else send({ type: 'NAVIGATE', direction: 'next' });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (!snapshot.open) send({ type: 'OPEN', focusFirst: true });
          else send({ type: 'NAVIGATE', direction: 'prev' });
        } else if (e.key === 'Home' && snapshot.open) {
          e.preventDefault();
          send({ type: 'NAVIGATE', direction: 'first' });
        } else if (e.key === 'End' && snapshot.open) {
          e.preventDefault();
          send({ type: 'NAVIGATE', direction: 'last' });
        } else if (e.key === 'Escape' && snapshot.open) {
          e.preventDefault();
          send({ type: 'CLOSE' });
        } else if (e.key === 'Enter' && snapshot.open && snapshot.highlightedId) {
          e.preventDefault();
          send({ type: 'SELECT' });
        } else if (snapshot.open && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          send({ type: 'TYPEAHEAD', char: e.key });
        }
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={snapshot.open}
        aria-controls={menuId}
        onClick={() => send({ type: 'TOGGLE' })}
      >
        {trigger}
      </div>
      {snapshot.present ? (
        <div id={menuId} role="menu" data-scope="menu" data-part="content">
          {coreProps.items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              data-scope="menu"
              data-part="item"
              data-highlighted={snapshot.highlightedId === item.id ? 'true' : undefined}
              data-destructive={item.destructive ? 'true' : undefined}
              onPointerEnter={() => send({ type: 'HIGHLIGHT', id: item.id })}
              onClick={() => send({ type: 'SELECT', id: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Combobox({
  placeholder = '搜索并选择…',
  emptyLabel = '无匹配项',
  className,
  ...coreProps
}: CoreComboboxProps & { placeholder?: string; emptyLabel?: string; className?: string }) {
  const listId = useId();
  const [snapshot, send] = useMachine(createComboboxMachine, coreProps);

  return (
    <div data-scope="combobox" data-part="root" className={className}>
      <div data-scope="input" data-part="field">
        <input
          type="text"
          role="combobox"
          aria-expanded={snapshot.open}
          aria-controls={listId}
          aria-autocomplete="list"
          placeholder={placeholder}
          value={snapshot.inputValue}
          disabled={snapshot.disabled}
          data-scope="input"
          data-part="control"
          onFocus={() => send({ type: 'OPEN' })}
          onChange={(e) => send({ type: 'INPUT', value: e.target.value })}
          onKeyDown={(e) => {
            if (isImeComposing(e)) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              send({ type: 'NAVIGATE', direction: 'next' });
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              send({ type: 'NAVIGATE', direction: 'prev' });
            } else if (e.key === 'Enter' && snapshot.open) {
              e.preventDefault();
              send({ type: 'SELECT' });
            } else if (e.key === 'Escape' && snapshot.open) {
              e.preventDefault();
              send({ type: 'CLOSE' });
            }
          }}
        />
        {snapshot.inputValue ? (
          <button
            type="button"
            data-scope="input"
            data-part="clear-trigger"
            onClick={() => send({ type: 'CLEAR' })}
          >
            清除
          </button>
        ) : null}
      </div>
      {snapshot.open ? (
        <div id={listId} role="listbox" data-scope="combobox" data-part="listbox">
          {snapshot.filteredItems.length === 0 ? (
            <div style={{ padding: '12px', fontSize: 12.5, opacity: 0.65, textAlign: 'center' }}>
              {emptyLabel}
            </div>
          ) : (
            snapshot.filteredItems.map((item) => (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={snapshot.value === item.value}
                disabled={item.disabled}
                data-scope="menu"
                data-part="item"
                data-highlighted={snapshot.highlightedValue === item.value ? 'true' : undefined}
                onPointerEnter={() => send({ type: 'HIGHLIGHT', value: item.value })}
                onClick={() => send({ type: 'SELECT', value: item.value })}
              >
                <span>{item.label}</span>
                {snapshot.value === item.value ? <span aria-hidden="true">✓</span> : null}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function Calendar({ className, ...coreProps }: CoreCalendarProps & { className?: string }) {
  const [snapshot, send] = useMachine(createCalendarMachine, coreProps);

  return (
    <div
      data-scope="calendar"
      data-part="root"
      className={className}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: 1 });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: -1 });
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: 7 });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          send({ type: 'FOCUS_OFFSET', days: -7 });
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button
          type="button"
          aria-label="Previous month"
          data-scope="pagination"
          data-part="btn"
          onClick={() => send({ type: 'PREV_MONTH' })}
        >
          ‹
        </button>
        <strong style={{ fontSize: 13.5, fontVariantNumeric: 'tabular-nums' }}>
          {snapshot.monthLabel}
        </strong>
        <button
          type="button"
          aria-label="Next month"
          data-scope="pagination"
          data-part="btn"
          onClick={() => send({ type: 'NEXT_MONTH' })}
        >
          ›
        </button>
      </div>
      <div data-scope="calendar" data-part="grid" role="grid">
        {WEEKDAYS.map((w) => (
          <div key={w} style={{ textAlign: 'center', fontSize: 11, opacity: 0.55, padding: '4px 0' }}>
            {w}
          </div>
        ))}
        {snapshot.days.map((cell) => (
          <button
            key={cell.iso}
            type="button"
            disabled={cell.disabled}
            aria-label={cell.iso}
            aria-pressed={cell.selected}
            data-scope="calendar"
            data-part="day"
            data-outside={cell.inCurrentMonth ? undefined : 'true'}
            data-selected={cell.selected ? 'true' : undefined}
            data-in-range={cell.inRange ? 'true' : undefined}
            onClick={() => send({ type: 'SELECT_DATE', iso: cell.iso })}
          >
            {cell.day}
          </button>
        ))}
      </div>
    </div>
  );
}
