'use client';

import React, { useEffect, useId, useRef, type ReactNode } from 'react';
import {
  createCommandPaletteMachine,
  createRadioGroupMachine,
  type CommandItemSpec,
  type CommandPaletteProps as CoreCommandPaletteProps,
  type RadioGroupProps as CoreRadioGroupProps,
  type RadioItemSpec,
} from '@monok-ui/core';
import { bindDialogDocumentEffects, isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export function Kbd({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <kbd data-scope="kbd" data-part="root" className={className}>
      {children}
    </kbd>
  );
}

export interface LivePillProps {
  label: ReactNode;
  active?: boolean;
  className?: string;
}

export function LivePill({ label, active = true, className }: LivePillProps) {
  return (
    <span
      data-scope="live-pill"
      data-part="root"
      data-active={active ? 'true' : 'false'}
      className={className}
    >
      <span data-scope="live-pill" data-part="dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function Skeleton({
  width = '100%',
  height = 16,
  className,
}: {
  width?: number | string;
  height?: number | string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-scope="skeleton"
      data-part="root"
      className={className}
      style={{ width, height }}
    />
  );
}

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div
      data-scope="empty-state"
      data-part="root"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 8,
        padding: '32px 20px',
      }}
    >
      {icon ? <div style={{ marginBottom: 4 }}>{icon}</div> : null}
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{title}</h3>
      {description ? (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.72, maxWidth: 320 }}>{description}</p>
      ) : null}
      {action ? <div style={{ marginTop: 8 }}>{action}</div> : null}
    </div>
  );
}

export interface SegmentedOption extends RadioItemSpec {
  label: ReactNode;
}

export interface SegmentedControlProps extends Omit<CoreRadioGroupProps, 'items'> {
  items: SegmentedOption[];
  ariaLabel?: string;
  className?: string;
}

export function SegmentedControl({
  items,
  ariaLabel = 'Segmented control',
  className,
  ...coreProps
}: SegmentedControlProps) {
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const keyboardNavRef = useRef(false);
  const [snapshot, send] = useMachine(createRadioGroupMachine, {
    ...coreProps,
    items: items.map(({ value, disabled }) => ({ value, disabled })),
  });

  useEffect(() => {
    if (!keyboardNavRef.current || !snapshot.focusedValue) return;
    keyboardNavRef.current = false;
    itemRefs.current.get(snapshot.focusedValue)?.focus();
  }, [snapshot.focusedValue]);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-scope="segmented"
      data-part="root"
      className={className}
    >
      {items.map((item) => {
        const checked = snapshot.value === item.value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              if (el) itemRefs.current.set(item.value, el);
              else itemRefs.current.delete(item.value);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={snapshot.disabled || item.disabled}
            tabIndex={checked ? 0 : -1}
            data-scope="segmented"
            data-part="item"
            data-state={checked ? 'checked' : 'unchecked'}
            onClick={() => {
              keyboardNavRef.current = false;
              send({ type: 'SELECT', value: item.value });
            }}
            onFocus={() => send({ type: 'FOCUS', value: item.value })}
            onBlur={() => send({ type: 'BLUR' })}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                keyboardNavRef.current = true;
                send({ type: 'NAVIGATE', direction: 'next' });
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                keyboardNavRef.current = true;
                send({ type: 'NAVIGATE', direction: 'prev' });
              } else if (e.key === 'Home') {
                e.preventDefault();
                keyboardNavRef.current = true;
                send({ type: 'NAVIGATE', direction: 'first' });
              } else if (e.key === 'End') {
                e.preventDefault();
                keyboardNavRef.current = true;
                send({ type: 'NAVIGATE', direction: 'last' });
              }
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface CommandPaletteProps extends CoreCommandPaletteProps {
  placeholder?: string;
  emptyLabel?: string;
  bindGlobalShortcut?: boolean;
}

export function CommandPalette({
  placeholder = '搜索组件、命令或快捷操作…',
  emptyLabel = '未找到匹配命令',
  bindGlobalShortcut = true,
  ...coreProps
}: CommandPaletteProps) {
  const layerId = useId();
  const [snapshot, send] = useMachine(createCommandPaletteMachine, coreProps);

  useEffect(() => {
    if (!bindGlobalShortcut || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        send({ type: 'TOGGLE' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bindGlobalShortcut, send]);

  useEffect(() => {
    return bindDialogDocumentEffects({
      id: `mk-cmd-${layerId}`,
      open: snapshot.open,
      closeOnEscape: true,
      onEscape: () => send({ type: 'CLOSE' }),
    });
  }, [layerId, snapshot.open, send]);

  if (!snapshot.open) return null;

  return (
    <div
      data-scope="dialog"
      data-part="backdrop"
      data-state="open"
      onClick={(e) => {
        if (e.target === e.currentTarget) send({ type: 'CLOSE' });
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        data-scope="command-palette"
        data-part="panel"
      >
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          placeholder={placeholder}
          value={snapshot.query}
          data-scope="command-palette"
          data-part="input"
          onChange={(e) => send({ type: 'SET_QUERY', query: e.target.value })}
          onKeyDown={(e) => {
            if (isImeComposing(e)) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              send({ type: 'NAVIGATE', direction: 'next' });
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              send({ type: 'NAVIGATE', direction: 'prev' });
            } else if (e.key === 'Enter') {
              e.preventDefault();
              send({ type: 'EXECUTE' });
            }
          }}
        />
        <div role="listbox" style={{ padding: 6, maxHeight: 320, overflowY: 'auto' }}>
          {snapshot.filteredItems.length === 0 ? (
            <div style={{ padding: '18px 12px', textAlign: 'center', fontSize: 13, opacity: 0.65 }}>
              {emptyLabel}
            </div>
          ) : (
            snapshot.filteredItems.map((item: CommandItemSpec) => {
              const active = snapshot.activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  disabled={item.disabled}
                  data-scope="command-palette"
                  data-part="item"
                  data-active={active ? 'true' : 'false'}
                  onPointerEnter={() => send({ type: 'SET_ACTIVE', id: item.id })}
                  onClick={() => send({ type: 'EXECUTE', id: item.id })}
                >
                  <span>{item.label}</span>
                  {item.group ? (
                    <span style={{ fontSize: 11.5, opacity: 0.58 }}>{item.group}</span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
