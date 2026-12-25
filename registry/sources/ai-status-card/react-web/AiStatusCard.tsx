import * as React from 'react';
import './ai-status-card.css';

export type AiAgentRunState = 'idle' | 'thinking' | 'running' | 'awaiting-approval' | 'completed' | 'failed';

export interface AiStatusCardProps {
  agentName: string;
  taskTitle: string;
  state: AiAgentRunState;
  latencyLabel?: string;
  tokenCount?: number;
  summary?: string;
  onApprove?: () => void;
  onCancel?: () => void;
  className?: string;
}

const STATE_LABEL: Record<AiAgentRunState, string> = {
  idle: 'Idle',
  thinking: 'Thinking',
  running: 'Running tools',
  'awaiting-approval': 'Approval needed',
  completed: 'Completed',
  failed: 'Failed',
};

/**
 * Community-authored AI agent status card distributed as copy-owned source.
 * Zero dependency on @monok-ui/core; inherits Sculpted Solid `--mk-solid-*` tokens
 * and supports RTL logical layout plus Windows forced-colors mode.
 */
export function AiStatusCard({
  agentName,
  taskTitle,
  state,
  latencyLabel,
  tokenCount,
  summary,
  onApprove,
  onCancel,
  className,
}: AiStatusCardProps): React.ReactElement {
  const showActions = state === 'awaiting-approval' && (onApprove || onCancel);

  return (
    <article
      className={className ? `mk-community-ai-card ${className}` : 'mk-community-ai-card'}
      data-scope="ai-status-card"
      data-state={state}
      aria-live={state === 'thinking' || state === 'running' ? 'polite' : 'off'}
    >
      <header className="mk-community-ai-card__header">
        <div>
          <p className="mk-community-ai-card__agent">{agentName}</p>
          <h3 className="mk-community-ai-card__title">{taskTitle}</h3>
        </div>
        <span className="mk-community-ai-card__badge" data-state={state}>
          <span className="mk-community-ai-card__dot" aria-hidden="true" />
          {STATE_LABEL[state]}
        </span>
      </header>

      {summary ? <p className="mk-community-ai-card__summary">{summary}</p> : null}

      <footer className="mk-community-ai-card__meta">
        <span>{latencyLabel ?? '—'}</span>
        <span>{typeof tokenCount === 'number' ? `${tokenCount.toLocaleString()} tok` : '0 tok'}</span>
      </footer>

      {showActions ? (
        <div className="mk-community-ai-card__actions">
          {onApprove ? (
            <button type="button" className="mk-community-ai-card__btn mk-community-ai-card__btn--primary" onClick={onApprove}>
              Approve
            </button>
          ) : null}
          {onCancel ? (
            <button type="button" className="mk-community-ai-card__btn" onClick={onCancel}>
              Cancel
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
