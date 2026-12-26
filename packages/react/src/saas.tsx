'use client';

import React, { useEffect, useId, useRef, type ReactNode } from 'react';
import {
  createRadioGroupMachine,
  type RadioGroupProps as CoreRadioGroupProps,
  type RadioItemSpec,
} from '@monok-ui/core';
import { bindDialogDocumentEffects, isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './skeleton.js';
export * from './empty-state.js';
export * from './command-palette.js';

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

