'use client';

import * as React from 'react';
import {
  createColorSwatchPickerMachine,
  createNavigationRailMachine,
  createSearchFieldMachine,
  type ColorSwatchPickerProps,
  type NavigationRailProps,
  type SearchFieldProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface SearchFieldComponentProps extends SearchFieldProps {
  id?: string;
  placeholder?: string;
  ariaLabel?: string;
  clearLabel?: string;
  className?: string;
}

/**
 * Accessible React Aria-inspired `SearchField` (`type="search"`, Escape clear, IME-safe Enter submit).
 */
export function SearchField({
  id,
  placeholder = 'Search…',
  ariaLabel = 'Search',
  clearLabel = 'Clear search',
  className,
  ...machineProps
}: SearchFieldComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createSearchFieldMachine, machineProps);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div
      data-scope="search-field"
      data-part="root"
      data-has-value={snapshot.hasValue ? 'true' : undefined}
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        paddingBlock: 6,
        paddingInline: 10,
      }}
    >
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={snapshot.value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        disabled={snapshot.disabled}
        readOnly={snapshot.readOnly}
        data-part="input"
        onChange={(e) => send({ type: 'CHANGE', value: e.target.value })}
        onKeyDown={(e) => {
          const composing = isImeComposing(e.nativeEvent);
          if (composing) return;
          if (e.key === 'Escape') {
            if (snapshot.hasValue) {
              e.preventDefault();
              send({ type: 'KEY', key: 'Escape', isComposing: false });
            }
            return;
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            send({ type: 'KEY', key: 'Enter', isComposing: false });
          }
        }}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'inherit',
          outline: 'none',
          minInlineSize: 120,
          flex: 1,
        }}
      />
      {snapshot.showClear ? (
        <button
          type="button"
          data-part="clear"
          aria-label={clearLabel}
          onClick={() => {
            send({ type: 'CLEAR' });
            inputRef.current?.focus();
          }}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'inherit',
            cursor: 'pointer',
            paddingBlock: 2,
            paddingInline: 6,
          }}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}

export interface ColorSwatchPickerComponentProps extends ColorSwatchPickerProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible `ColorSwatchPicker` with roving keyboard grid, readable contrast checkmarks,
 * and mandatory text labels (never color alone).
 */
export function ColorSwatchPicker({
  ariaLabel = 'Choose color',
  className,
  ...machineProps
}: ColorSwatchPickerComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createColorSwatchPickerMachine, machineProps);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-scope="color-swatch-picker"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${snapshot.columns}, minmax(32px, auto))`,
        gap: 8,
      }}
    >
      {snapshot.items.map((item, idx) => (
        <button
          key={item.value}
          type="button"
          role="radio"
          aria-label={`${item.label} (${item.value})`}
          aria-checked={item.selected}
          disabled={item.disabled}
          tabIndex={item.disabled ? -1 : item.focused ? 0 : -1}
          data-part="swatch"
          data-value={item.value}
          data-selected={item.selected ? 'true' : undefined}
          onFocus={() => send({ type: 'FOCUS_INDEX', index: idx })}
          onClick={() => send({ type: 'SELECT_INDEX', index: idx })}
          onKeyDown={(e) => {
            if (isImeComposing(e.nativeEvent)) return;
            if (
              e.key === 'ArrowRight' ||
              e.key === 'ArrowLeft' ||
              e.key === 'ArrowUp' ||
              e.key === 'ArrowDown' ||
              e.key === 'Home' ||
              e.key === 'End' ||
              e.key === 'Enter' ||
              e.key === ' '
            ) {
              e.preventDefault();
              send({ type: 'KEY', key: e.key });
            }
          }}
          style={{
            backgroundColor: item.value,
            color: item.textColor,
            inlineSize: 32,
            blockSize: 32,
            borderRadius: 999,
            border: '2px solid transparent',
            cursor: item.disabled ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
          }}
        >
          {item.selected ? '✓' : null}
        </button>
      ))}
    </div>
  );
}

export interface NavigationRailComponentProps extends NavigationRailProps {
  ariaLabel?: string;
  expandLabel?: string;
  collapseLabel?: string;
  className?: string;
}

/**
 * Adaptive Material 3 / SwiftUI-style `NavigationRail` switching between
 * `compact` (bottom bar), `medium` (rail), and `expanded` (sidebar).
 */
export function NavigationRail({
  ariaLabel = 'Primary navigation',
  expandLabel = 'Expand navigation',
  collapseLabel = 'Collapse navigation',
  className,
  ...machineProps
}: NavigationRailComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createNavigationRailMachine, machineProps);

  return (
    <nav
      aria-label={ariaLabel}
      data-scope="navigation-rail"
      data-part="root"
      data-mode={snapshot.mode}
      data-bottom-bar={snapshot.isBottomBar ? 'true' : undefined}
      className={className}
      style={{
        display: 'flex',
        flexDirection: snapshot.isBottomBar ? 'row' : 'column',
        gap: 6,
        paddingBlock: 8,
        paddingInline: 8,
      }}
    >
      {!snapshot.isBottomBar ? (
        <button
          type="button"
          data-part="toggle"
          aria-expanded={snapshot.mode === 'expanded'}
          aria-label={snapshot.mode === 'expanded' ? collapseLabel : expandLabel}
          onClick={() => send({ type: 'TOGGLE_EXPANDED' })}
        >
          {snapshot.mode === 'expanded' ? '«' : '»'}
        </button>
      ) : null}

      {machineProps.items.map((item) => {
        const active = snapshot.activeId === item.id;
        const focused = snapshot.focusedId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-part="item"
            data-active={active ? 'true' : undefined}
            aria-current={active ? 'page' : undefined}
            aria-label={item.label}
            disabled={item.disabled}
            tabIndex={item.disabled ? -1 : focused ? 0 : -1}
            onClick={() => send({ type: 'SELECT', id: item.id })}
            onKeyDown={(e) => {
              if (isImeComposing(e.nativeEvent)) return;
              if (
                e.key === 'ArrowDown' ||
                e.key === 'ArrowUp' ||
                e.key === 'ArrowLeft' ||
                e.key === 'ArrowRight' ||
                e.key === 'Home' ||
                e.key === 'End' ||
                e.key === 'Enter' ||
                e.key === ' '
              ) {
                e.preventDefault();
                send({ type: 'KEY', key: e.key });
              }
            }}
          >
            {snapshot.showLabels ? (
              <span data-part="label">{item.label}</span>
            ) : (
              <span data-part="glyph" aria-hidden="true">
                {item.label.slice(0, 1).toUpperCase()}
              </span>
            )}
            {item.badgeCount && item.badgeCount > 0 ? (
              <span data-part="badge">{item.badgeCount}</span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
