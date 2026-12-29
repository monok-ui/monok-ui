'use client';

import * as React from 'react';
import { createTagInputMachine, type TagInputProps } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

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
