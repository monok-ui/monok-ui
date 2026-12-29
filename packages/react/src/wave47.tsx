'use client';

import * as React from 'react';
import { createJsonTreeMachine, type JsonTreeProps } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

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
