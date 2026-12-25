'use client';

import React, { useState, type ReactNode } from 'react';
import { isImeComposing } from '@monok-ui/dom';
import { Badge } from './primitives.js';

export interface AiMessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  streaming?: boolean;
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function AiMessageBubble({
  role,
  streaming = false,
  meta,
  className,
  children,
}: AiMessageBubbleProps) {
  return (
    <article
      data-scope="ai-message"
      data-part="root"
      data-role={role}
      data-streaming={streaming ? 'true' : undefined}
      className={className}
    >
      <div data-scope="ai-message" data-part="bubble">
        {children}
      </div>
      {meta ? (
        <div style={{ fontSize: 11.5, opacity: 0.72, paddingLeft: 4, paddingRight: 4 }}>
          {meta}
        </div>
      ) : null}
    </article>
  );
}

export interface ThinkingAccordionProps {
  summary?: string;
  defaultOpen?: boolean;
  durationLabel?: string;
  children?: ReactNode;
}

export function ThinkingAccordion({
  summary = '思考过程',
  defaultOpen = false,
  durationLabel,
  children,
}: ThinkingAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div data-scope="tool-call" data-part="root" data-state={open ? 'open' : 'closed'}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{
          border: 0,
          background: 'transparent',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          color: 'inherit',
          font: 'inherit',
          fontWeight: 600,
        }}
      >
        <span>{summary}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {durationLabel ? <Badge tone="neutral">{durationLabel}</Badge> : null}
          <span aria-hidden="true">{open ? '⌃' : '⌄'}</span>
        </span>
      </button>
      {open ? <div style={{ opacity: 0.85, lineHeight: 1.5 }}>{children}</div> : null}
    </div>
  );
}

export interface ToolCallCardProps {
  toolName: string;
  status: 'running' | 'success' | 'error';
  detail?: ReactNode;
  children?: ReactNode;
}

export function ToolCallCard({ toolName, status, detail, children }: ToolCallCardProps) {
  const tone = status === 'success' ? 'success' : status === 'running' ? 'accent' : 'solid';
  const label = status === 'success' ? '已完成' : status === 'running' ? '执行中' : '失败';

  return (
    <div data-scope="tool-call" data-part="root" data-state={status}>
      <div data-scope="tool-call" data-part="header">
        <span>{toolName}</span>
        <Badge tone={tone}>{label}</Badge>
      </div>
      {detail ? <div style={{ opacity: 0.78 }}>{detail}</div> : null}
      {children}
    </div>
  );
}

export interface CitationPillProps {
  index: number;
  label?: string;
  onClick?: () => void;
}

export function CitationPill({ index, label, onClick }: CitationPillProps) {
  return (
    <button
      type="button"
      data-scope="citation-pill"
      data-part="root"
      aria-label={label ? `Citation ${index}: ${label}` : `Citation ${index}`}
      onClick={onClick}
    >
      <span>{index}</span>
      {label ? <span>{label}</span> : null}
    </button>
  );
}

export interface PromptComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
  submitLabel?: ReactNode;
  toolbarLeft?: ReactNode;
}

export function PromptComposer({
  value,
  onValueChange,
  onSubmit,
  placeholder = '输入你的想法或指令…',
  disabled = false,
  submitLabel = '发送',
  toolbarLeft,
}: PromptComposerProps) {
  const canSend = !disabled && value.trim().length > 0;

  return (
    <form
      data-scope="prompt-composer"
      data-part="root"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSubmit();
      }}
    >
      <textarea
        data-scope="prompt-composer"
        data-part="textarea"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (isImeComposing(e)) return;
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (canSend) onSubmit();
          }
        }}
      />
      <div data-scope="prompt-composer" data-part="footer">
        <div>{toolbarLeft}</div>
        <button
          type="submit"
          data-scope="button"
          data-part="root"
          data-variant="primary"
          data-size="sm"
          disabled={!canSend}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
