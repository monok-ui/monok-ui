'use client';

import * as React from 'react';
import {
  computeBreadcrumbItems,
  createTagInputMachine,
  type BreadcrumbCollapseOptions,
  type BreadcrumbItemSpec,
  type TagInputProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface BreadcrumbsProps extends BreadcrumbCollapseOptions {
  items: readonly BreadcrumbItemSpec[];
  separator?: string;
  ariaLabel?: string;
  className?: string;
  onNavigate?: (item: BreadcrumbItemSpec) => void;
}

/**
 * Accessible overflow-collapsing Breadcrumbs (`<nav><ol>` + `aria-current="page"`).
 */
export function Breadcrumbs({
  items,
  maxItems,
  itemsBeforeCollapse,
  itemsAfterCollapse,
  ellipsisLabel,
  separator = '/',
  ariaLabel = 'Breadcrumb',
  className,
  onNavigate,
}: BreadcrumbsProps): React.ReactElement {
  const entries = React.useMemo(
    () =>
      computeBreadcrumbItems(items, {
        maxItems,
        itemsBeforeCollapse,
        itemsAfterCollapse,
        ellipsisLabel,
      }),
    [items, maxItems, itemsBeforeCollapse, itemsAfterCollapse, ellipsisLabel]
  );

  return (
    <nav data-scope="breadcrumbs" data-part="root" aria-label={ariaLabel} className={className}>
      <ol
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        {entries.map((entry, idx) => (
          <li
            key={entry.id}
            data-part={entry.kind === 'ellipsis' ? 'ellipsis' : 'item'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            {idx > 0 ? (
              <span data-part="separator" aria-hidden="true" style={{ opacity: 0.5 }}>
                {separator}
              </span>
            ) : null}
            {entry.kind === 'ellipsis' ? (
              <span
                aria-label={`${entry.collapsedItems?.length ?? 0} hidden levels`}
                title={entry.collapsedItems?.map((c) => c.label).join(' / ')}
              >
                {entry.label}
              </span>
            ) : entry.isCurrent ? (
              <span aria-current="page" data-part="current" style={{ fontWeight: 600 }}>
                {entry.label}
              </span>
            ) : (
              <a
                href={entry.href ?? '#'}
                data-part="link"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate({ id: entry.id, label: entry.label, href: entry.href });
                  }
                }}
              >
                {entry.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface FieldsetProps {
  legend: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Native `<fieldset>` + `<legend>` semantic grouping primitive modeled on Base UI Fieldset.
 */
export function Fieldset({
  legend,
  description,
  disabled,
  className,
  children,
}: FieldsetProps): React.ReactElement {
  const descId = React.useId();
  return (
    <fieldset
      data-scope="fieldset"
      data-part="root"
      disabled={disabled}
      aria-describedby={description ? descId : undefined}
      className={className}
    >
      <legend data-part="legend">{legend}</legend>
      {description ? (
        <p id={descId} data-part="description" style={{ marginBlockStart: 4, marginBlockEnd: 10 }}>
          {description}
        </p>
      ) : null}
      {children}
    </fieldset>
  );
}

export interface TagInputComponentProps extends TagInputProps {
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * IME-safe tokenized TagInput supporting Enter/comma delimiters, paste splitting,
 * case-insensitive dedupe, `maxTags`, and direct remove buttons.
 */
export function TagInput({
  placeholder = 'Add tag…',
  ariaLabel = 'Tags',
  className,
  ...machineProps
}: TagInputComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createTagInputMachine, machineProps);
  const delimiters = machineProps.delimiters ?? [',', ';'];

  return (
    <div
      data-scope="tag-input"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      data-at-limit={snapshot.atLimit ? 'true' : undefined}
      className={className}
      style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}
    >
      {snapshot.tags.map((tag) => (
        <span
          key={tag}
          data-part="tag"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <span>{tag}</span>
          <button
            type="button"
            data-part="remove"
            disabled={snapshot.disabled}
            aria-label={`Remove ${tag}`}
            onClick={() => send({ type: 'REMOVE_TAG', tag })}
          >
            ×
          </button>
        </span>
      ))}
      <input
        type="text"
        data-part="input"
        aria-label={ariaLabel}
        placeholder={snapshot.atLimit ? '' : placeholder}
        disabled={snapshot.disabled || snapshot.atLimit}
        value={snapshot.draft}
        onChange={(e) => send({ type: 'CHANGE_DRAFT', value: e.target.value })}
        onPaste={(e) => {
          const text = e.clipboardData.getData('text');
          if (delimiters.some((d) => text.includes(d)) || text.includes('\n')) {
            e.preventDefault();
            send({ type: 'PASTE', text });
          }
        }}
        onKeyDown={(e) => {
          if (isImeComposing(e.nativeEvent)) return;
          if (e.key === 'Enter' || delimiters.includes(e.key)) {
            if (snapshot.draft.trim().length > 0) {
              e.preventDefault();
              send({ type: 'COMMIT' });
            }
          } else if (e.key === 'Backspace' && snapshot.draft.length === 0) {
            send({ type: 'REMOVE_LAST' });
          }
        }}
      />
    </div>
  );
}
