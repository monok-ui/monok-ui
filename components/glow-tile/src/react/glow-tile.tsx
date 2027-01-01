'use client';

import * as React from 'react';
import type { GlowTileMode, GlowTileTone } from '../shared/theme.js';

export type { GlowTileMode, GlowTileTone };

export interface GlowTileProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Name of the action, for screen readers. */
  label: string;
  /** Color of the light: any CSS color. Follows the tone when left out. */
  glow?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: GlowTileMode;
  /** Preset color of the light. Defaults to `azure`. */
  tone?: GlowTileTone;
  /** The icon, an `svg`. Its fill and stroke stay yours, so a rule of the app for `svg` can change them. */
  children: React.ReactNode;
}

/** An icon button lit in its own color. Pass `aria-pressed` to use it as a toggle. */
export const GlowTile = React.forwardRef<HTMLButtonElement, GlowTileProps>(function GlowTile(
  { label, glow, mode, tone = 'azure', className, style, type = 'button', children, ...rest },
  ref
) {
  const classes = className ? `mk-glow-tile ${className}` : 'mk-glow-tile';
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-label={label}
      data-mode={mode}
      data-tone={tone}
      className={classes}
      style={glow ? ({ '--mk-glow-tile-light': glow, ...style } as React.CSSProperties) : style}
    >
      {children}
    </button>
  );
});
