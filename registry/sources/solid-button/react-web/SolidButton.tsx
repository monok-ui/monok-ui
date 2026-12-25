'use client';

import React, { useState } from 'react';

export interface SolidButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'action' | 'ink' | 'surface' | 'success';
  size?: 'sm' | 'md' | 'lg';
  onPress?: () => void | Promise<void>;
}

/**
 * Sculpted Solid Button (React Web)
 * Zero-blur raised solid surface with inset top rim highlight and WCAG AA action contrast.
 */
export function SolidButton({
  tone = 'action',
  size = 'md',
  disabled,
  onPress,
  onClick,
  children,
  className = '',
  ...rest
}: SolidButtonProps) {
  const [phase, setPhase] = useState<'idle' | 'pending' | 'done'>('idle');

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (disabled || phase === 'pending' || !onPress) return;
    const maybePromise = onPress();
    if (maybePromise && typeof (maybePromise as Promise<void>).then === 'function') {
      setPhase('pending');
      try {
        await maybePromise;
        setPhase('done');
        setTimeout(() => setPhase('idle'), 900);
      } catch {
        setPhase('idle');
      }
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || phase === 'pending'}
      data-mk-design="solid"
      data-mk-tone={tone}
      data-mk-size={size}
      data-mk-phase={phase}
      className={`mk-solid-button ${className}`.trim()}
      onClick={handleClick}
      {...rest}
    >
      <span className="mk-solid-button__label">
        {phase === 'pending' ? 'Working...' : phase === 'done' ? 'Done' : children}
      </span>
    </button>
  );
}
