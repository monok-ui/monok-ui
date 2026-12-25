'use client';

import * as React from 'react';
import {
  computeScrollThumb,
  createEditableMachine,
  type EditableProps,
  type LivePoliteness,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface MkEditableProps extends EditableProps {
  className?: string;
  inputLabel?: string;
  style?: React.CSSProperties;
}

/**
 * Accessible inline-edit control with CJK IME-safe Enter commit, Escape revert,
 * and automatic focus restoration back to the preview button.
 */
export function MkEditable({
  className,
  inputLabel = 'Edit value',
  style,
  ...machineProps
}: MkEditableProps): React.ReactElement {
  const [snapshot, send] = useMachine(createEditableMachine, machineProps);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const wasEditingRef = React.useRef(false);

  React.useEffect(() => {
    if (snapshot.editing && !wasEditingRef.current) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (!snapshot.editing && wasEditingRef.current) {
      triggerRef.current?.focus();
    }
    wasEditingRef.current = snapshot.editing;
  }, [snapshot.editing]);

  return (
    <div
      data-scope="editable"
      data-part="root"
      data-state={snapshot.state}
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
      style={style}
    >
      {snapshot.editing ? (
        <input
          ref={inputRef}
          type="text"
          data-part="input"
          aria-label={inputLabel}
          value={snapshot.draft}
          onChange={(e) => send({ type: 'CHANGE', value: e.target.value })}
          onBlur={() => send({ type: 'BLUR' })}
          onKeyDown={(e) => {
            if (isImeComposing(e.nativeEvent)) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              send({ type: 'COMMIT' });
            } else if (e.key === 'Escape') {
              e.preventDefault();
              send({ type: 'CANCEL' });
            }
          }}
        />
      ) : (
        <button
          ref={triggerRef}
          type="button"
          data-part="preview"
          data-empty={snapshot.isEmpty ? 'true' : undefined}
          disabled={snapshot.disabled}
          aria-readonly={snapshot.readOnly ? 'true' : undefined}
          onClick={() => send({ type: 'EDIT' })}
        >
          {snapshot.isEmpty ? snapshot.placeholder || 'Click to edit' : snapshot.value}
        </button>
      )}
    </div>
  );
}

export interface MkLiveRegionProps {
  message: string;
  politeness?: LivePoliteness;
  visuallyHidden?: boolean;
  className?: string;
}

export function MkLiveRegion({
  message,
  politeness = 'polite',
  visuallyHidden = true,
  className,
}: MkLiveRegionProps): React.ReactElement {
  return (
    <div
      data-scope="live-region"
      data-part="root"
      data-hidden={visuallyHidden ? 'true' : undefined}
      role={politeness === 'assertive' ? 'alert' : 'status'}
      aria-live={politeness}
      aria-atomic="true"
      className={className}
    >
      {message}
    </div>
  );
}

export interface MkEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  /** Semantic heading order (`h2`–`h6`) to preserve document outline hierarchy. */
  headingOrder?: 2 | 3 | 4 | 5 | 6;
  className?: string;
  style?: React.CSSProperties;
}

export function MkEmptyState({
  title,
  description,
  icon,
  actions,
  headingOrder = 3,
  className,
  style,
}: MkEmptyStateProps): React.ReactElement {
  const HeadingTag = `h${headingOrder}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return (
    <section
      data-scope="empty-state"
      data-part="root"
      role="status"
      aria-live="polite"
      className={className}
      style={style}
    >
      {icon ? <div data-part="icon" aria-hidden="true">{icon}</div> : null}
      <HeadingTag data-part="title">{title}</HeadingTag>
      {description ? <p data-part="description">{description}</p> : null}
      {actions ? <div data-part="actions">{actions}</div> : null}
    </section>
  );
}

export interface MkScrollAreaProps {
  children: React.ReactNode;
  maxHeight?: number | string;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

export function MkScrollArea({
  children,
  maxHeight = 280,
  className,
  style,
  ariaLabel,
}: MkScrollAreaProps): React.ReactElement {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const [thumb, setThumb] = React.useState(() =>
    computeScrollThumb({ viewportSize: 0, contentSize: 0, scrollOffset: 0 })
  );

  const syncThumb = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    setThumb(
      computeScrollThumb({
        viewportSize: el.clientHeight,
        contentSize: el.scrollHeight,
        scrollOffset: el.scrollTop,
      })
    );
  }, []);

  React.useEffect(() => {
    syncThumb();
  }, [syncThumb, children]);

  return (
    <div data-scope="scroll-area" data-part="root" className={className} style={style}>
      <div
        ref={viewportRef}
        data-part="viewport"
        role={ariaLabel ? 'region' : undefined}
        aria-label={ariaLabel}
        tabIndex={0}
        style={{ maxHeight }}
        onScroll={syncThumb}
      >
        {children}
      </div>
      {thumb.scrollable ? (
        <div data-part="scrollbar" aria-hidden="true">
          <div
            data-part="thumb"
            style={{
              height: `${thumb.thumbSize}px`,
              transform: `translateY(${thumb.thumbOffset}px)`,
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
