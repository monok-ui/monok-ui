'use client';

import React, { useState, type ReactNode } from 'react';
import { Badge } from './primitives.js';

/**
 * StreamingText (Vercel AI Elements / assistant-ui pattern).
 * Renders progressive text with a reduced-motion-safe caret while `streaming` is true.
 */
export function StreamingText({
  text,
  streaming = false,
  className,
}: {
  text: string;
  streaming?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-live={streaming ? 'polite' : undefined}
      data-scope="streaming-text"
      data-streaming={streaming ? 'true' : undefined}
      className={className}
    >
      {text}
      {streaming ? <span data-scope="streaming-cursor" aria-hidden="true" /> : null}
    </span>
  );
}

/**
 * ApprovalBanner (CopilotKit / assistant-ui human-in-the-loop tool call gate).
 */
export function ApprovalBanner({
  title,
  toolName,
  description,
  onApprove,
  onReject,
  approveLabel = '批准执行',
  rejectLabel = '拒绝',
  status = 'pending',
}: {
  title: ReactNode;
  toolName: string;
  description?: ReactNode;
  onApprove?: () => void;
  onReject?: () => void;
  approveLabel?: ReactNode;
  rejectLabel?: ReactNode;
  status?: 'pending' | 'approved' | 'rejected';
}) {
  return (
    <div role="region" aria-label={`Approval for ${toolName}`} data-scope="approval-banner" data-part="root" data-status={status}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <strong style={{ fontSize: 13.5 }}>{title}</strong>
        <Badge tone={status === 'approved' ? 'success' : status === 'rejected' ? 'danger' : 'accent'}>
          {status === 'approved' ? '已批准' : status === 'rejected' ? '已拒绝' : toolName}
        </Badge>
      </div>
      {description ? <p style={{ margin: 0, fontSize: 12.5, opacity: 0.8 }}>{description}</p> : null}
      {status === 'pending' ? (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="surface"
            data-size="sm"
            onClick={onReject}
          >
            {rejectLabel}
          </button>
          <button
            type="button"
            data-scope="button"
            data-part="root"
            data-variant="primary"
            data-size="sm"
            onClick={onApprove}
          >
            {approveLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function ModelPicker({
  models,
  value,
  onValueChange,
}: {
  models: Array<{ id: string; label: string; provider: string; tag?: string }>;
  value: string;
  onValueChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = models.find((m) => m.id === value) ?? models[0];

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }} data-scope="model-picker">
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        data-scope="select"
        data-part="trigger"
        onClick={() => setOpen((v) => !v)}
      >
        <span>{current?.label ?? value}</span>
        <span aria-hidden="true" style={{ opacity: 0.55 }}>⌄</span>
      </button>
      {open ? (
        <div role="listbox" data-scope="menu" data-part="content">
          {models.map((m) => (
            <button
              key={m.id}
              type="button"
              role="option"
              aria-selected={m.id === value}
              data-scope="menu"
              data-part="item"
              data-highlighted={m.id === value ? 'true' : undefined}
              onClick={() => {
                onValueChange(m.id);
                setOpen(false);
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <strong>{m.label}</strong>
                <span style={{ fontSize: 11, opacity: 0.6 }}>{m.provider}</span>
              </span>
              {m.tag ? <Badge tone="neutral">{m.tag}</Badge> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ChainOfThought({
  steps,
}: {
  steps: Array<{ id: string; title: string; status: 'pending' | 'running' | 'done'; detail?: string }>;
}) {
  return (
    <ol data-scope="chain-of-thought" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {steps.map((step) => (
        <li
          key={step.id}
          data-state={step.status}
          style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 13 }}
        >
          <span
            aria-hidden="true"
            data-scope="steps"
            data-part="dot"
            data-state={step.status === 'done' ? 'done' : step.status === 'running' ? 'active' : 'pending'}
          >
            {step.status === 'done' ? '✓' : step.status === 'running' ? '•' : '○'}
          </span>
          <div style={{ minWidth: 0 }}>
            <strong style={{ fontWeight: 600 }}>{step.title}</strong>
            {step.detail ? (
              <div style={{ fontSize: 12, opacity: 0.72, marginTop: 2 }}>{step.detail}</div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
