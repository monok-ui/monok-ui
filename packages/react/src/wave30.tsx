'use client';

import * as React from 'react';
import { evaluatePasswordStrength } from '@monok-ui/core';
import { Meter } from './wave24.js';

export interface ReadMoreProps {
  text: string;
  lines?: number;
  expandLabel?: string;
  collapseLabel?: string;
  defaultExpanded?: boolean;
  className?: string;
}

/**
 * Accessible line-clamped text expander (`aria-expanded` + `aria-controls`).
 */
export function ReadMore({
  text,
  lines = 3,
  expandLabel = 'Read more',
  collapseLabel = 'Collapse',
  defaultExpanded = false,
  className,
}: ReadMoreProps): React.ReactElement {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const contentId = React.useId();

  return (
    <div
      data-scope="read-more"
      data-part="root"
      data-expanded={expanded ? 'true' : 'false'}
      className={className}
    >
      <p
        id={contentId}
        data-part="content"
        style={
          expanded
            ? { margin: 0 }
            : {
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: Math.max(1, Math.floor(lines)),
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }
        }
      >
        {text}
      </p>
      <button
        type="button"
        data-part="trigger"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((prev) => !prev)}
        style={{
          marginBlockStart: 6,
          padding: 0,
          border: 0,
          background: 'transparent',
          color: 'var(--mk-solid-accent, #0062d6)',
          fontWeight: 600,
          cursor: 'pointer',
          touchAction: 'manipulation',
        }}
      >
        {expanded ? collapseLabel : expandLabel}
      </button>
    </div>
  );
}

export interface PasswordStrengthMeterProps {
  password: string;
  minLength?: number;
  label?: string;
  className?: string;
}

/**
 * Composes `evaluatePasswordStrength` directly into WHATWG `<Meter />`.
 */
export function PasswordStrengthMeter({
  password,
  minLength = 8,
  label = 'Password strength',
  className,
}: PasswordStrengthMeterProps): React.ReactElement {
  const result = React.useMemo(
    () => evaluatePasswordStrength(password, minLength),
    [password, minLength]
  );

  return (
    <div
      data-scope="password-strength"
      data-part="root"
      data-level={result.level}
      data-score={result.score}
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span>{label}</span>
        <strong data-part="level">{result.level}</strong>
      </div>
      <Meter {...result.meterInput} label={label} />
    </div>
  );
}

export interface BackTopProps {
  ariaLabel?: string;
  label?: string;
  className?: string;
  onScrollTop?: () => void;
}

/**
 * Accessible floating BackTop trigger (`>= 44px` target, safe-area aware,
 * respects `prefers-reduced-motion`).
 */
export function BackTop({
  ariaLabel = 'Back to top',
  label = '↑',
  className,
  onScrollTop,
}: BackTopProps): React.ReactElement {
  const handleClick = () => {
    if (onScrollTop) {
      onScrollTop();
      return;
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      const reduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <button
      type="button"
      data-scope="back-top"
      data-part="root"
      aria-label={ariaLabel}
      className={className}
      onClick={handleClick}
      style={{
        position: 'fixed',
        insetBlockEnd: 'calc(20px + env(safe-area-inset-bottom, 0px))',
        insetInlineEnd: 20,
        minInlineSize: 44,
        minBlockSize: 44,
        borderRadius: 999,
        touchAction: 'manipulation',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}
