'use client';

import * as React from 'react';
import {
  createDisclosureGroupMachine,
  createInlineConfirmMachine,
  type InlineConfirmProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface DisclosureSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface DisclosureGroupComponentProps {
  sections: readonly DisclosureSection[];
  allowsMultipleExpanded?: boolean;
  defaultExpandedIds?: readonly string[];
  disabled?: boolean;
  className?: string;
}

/**
 * React Aria-inspired `DisclosureGroup` with independent/single expansion modes.
 */
export function DisclosureGroup({
  sections,
  allowsMultipleExpanded = true,
  defaultExpandedIds,
  disabled,
  className,
}: DisclosureGroupComponentProps): React.ReactElement {
  const itemIds = React.useMemo(() => sections.map((s) => s.id), [sections]);
  const [snapshot, send] = useMachine(createDisclosureGroupMachine, {
    itemIds,
    allowsMultipleExpanded,
    defaultExpandedIds,
    disabled,
  });

  return (
    <div data-scope="disclosure-group" data-part="root" className={className}>
      {sections.map((section) => {
        const expanded = snapshot.expandedIds.includes(section.id);
        return (
          <div key={section.id} data-part="item" data-expanded={expanded ? 'true' : 'false'}>
            <h3 data-part="heading">
              <button
                type="button"
                data-part="trigger"
                disabled={snapshot.disabled}
                aria-expanded={expanded}
                onClick={() => send({ type: 'TOGGLE', id: section.id })}
              >
                {section.title}
              </button>
            </h3>
            {expanded ? <div data-part="panel">{section.content}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

export interface InlineConfirmComponentProps extends InlineConfirmProps {
  idleLabel?: string;
  armedLabel?: string;
  confirmedLabel?: string;
  className?: string;
}

/**
 * Two-step inline confirmation button avoiding modal fatigue while guarding accidental double-clicks.
 */
export function InlineConfirm({
  idleLabel = 'Delete',
  armedLabel = 'Click again to confirm',
  confirmedLabel = 'Deleted',
  className,
  ...machineProps
}: InlineConfirmComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createInlineConfirmMachine, machineProps);
  const label =
    snapshot.phase === 'armed'
      ? armedLabel
      : snapshot.phase === 'confirmed'
        ? confirmedLabel
        : idleLabel;

  return (
    <button
      type="button"
      data-scope="inline-confirm"
      data-part="root"
      data-phase={snapshot.phase}
      aria-live="polite"
      disabled={snapshot.disabled || snapshot.phase === 'confirmed'}
      onClick={() => send({ type: 'PRESS' })}
      className={className}
    >
      {label}
    </button>
  );
}
