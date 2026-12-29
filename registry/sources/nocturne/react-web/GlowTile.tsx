'use client';

import * as React from 'react';
import './nocturne.css';
import './glow-tile.css';

export interface GlowTileProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Name of the action, for screen readers. */
  label: string;
  /** Color of the light: any CSS color. Follows the preset when left out. */
  glow?: string;
  /** The icon, an `svg`. Its fill and stroke stay yours, so a rule of the app for `svg` can change them. */
  children: React.ReactNode;
}

/** An icon button lit in its own color. Pass `aria-pressed` to use it as a toggle. */
export const GlowTile = React.forwardRef<HTMLButtonElement, GlowTileProps>(function GlowTile(
  { label, glow, className, style, type = 'button', children, ...rest },
  ref
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-label={label}
      className={['mk-glow-tile', className].filter(Boolean).join(' ')}
      style={glow ? ({ '--mk-glow-tile-light': glow, ...style } as React.CSSProperties) : style}
    >
      {children}
    </button>
  );
});
