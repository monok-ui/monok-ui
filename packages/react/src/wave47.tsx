'use client';

import * as React from 'react';
import {
  createJsonTreeMachine,
  createSegmentGroupMachine,
  type JsonTreeProps,
  type SegmentGroupProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface SegmentGroupComponentProps extends SegmentGroupProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Compact WAI-ARIA radiogroup `SegmentGroup` with RTL-aware arrow roving.
 */
export function SegmentGroup({
  ariaLabel = 'Segments',
  className,
  ...machineProps
}: SegmentGroupComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createSegmentGroupMachine, machineProps);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isImeComposing(event.nativeEvent)) return;
    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      send({ type: 'KEY', key: event.key });
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-orientation={snapshot.orientation}
      dir={snapshot.dir}
      data-scope="segment-group"
      data-part="root"
      className={className}
      onKeyDown={handleKeyDown}
    >
      {snapshot.items.map((item) => {
        const checked = snapshot.value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={snapshot.disabled || item.disabled}
            tabIndex={checked ? 0 : -1}
            data-part="item"
            data-state={checked ? 'checked' : 'unchecked'}
            onClick={() => send({ type: 'SELECT', value: item.value })}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface JsonTreeViewProps extends JsonTreeProps {
  className?: string;
}

/**
 * Cycle-safe, expandable `JsonTreeView` inspector with memoized flat node projection.
 */
export function JsonTreeView({
  className,
  ...machineProps
}: JsonTreeViewProps): React.ReactElement {
  const [snapshot, send] = useMachine(createJsonTreeMachine, machineProps);

  return (
    <div role="tree" data-scope="json-tree" data-part="root" className={className}>
      <div data-part="controls">
        <button type="button" onClick={() => send({ type: 'EXPAND_ALL' })}>
          Expand all
        </button>
        <button type="button" onClick={() => send({ type: 'COLLAPSE_ALL' })}>
          Collapse all
        </button>
      </div>
      <div data-part="nodes">
        {snapshot.visibleNodes.map((node) => (
          <div
            key={node.path}
            role="treeitem"
            aria-expanded={node.expandable ? node.expanded : undefined}
            aria-level={node.depth + 1}
            data-part="node"
            data-kind={node.kind}
            style={{ paddingInlineStart: `${node.depth * 14 + 6}px` }}
          >
            {node.expandable ? (
              <button
                type="button"
                data-part="toggle"
                onClick={() => send({ type: 'TOGGLE', path: node.path })}
              >
                {node.expanded ? '▾' : '▸'} {node.key}
              </button>
            ) : (
              <span data-part="key">{node.key}</span>
            )}{' '}
            <code data-part="summary">{node.summary}</code>
          </div>
        ))}
      </div>
    </div>
  );
}
