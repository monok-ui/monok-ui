'use client';

import * as React from 'react';
import type { ColorMode } from '@monok-ui/tokens';
import type { SolidPresetName } from '@monok-ui/design-sculpted-solid/rn';

export interface MonokDesignContextValue {
  design: string;
  preset: string;
  mode: ColorMode;
}

const DEFAULT_DESIGN: MonokDesignContextValue = { design: 'solid', preset: 'crisp', mode: 'light' };

/** `null` when no provider is above: popups then follow the attributes on `<html>` or `<body>`. */
export const MonokDesignContext = React.createContext<MonokDesignContextValue | null>(null);

export function useMonokDesign(): MonokDesignContextValue {
  return React.useContext(MonokDesignContext) ?? DEFAULT_DESIGN;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribeToColorScheme(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function readColorScheme(): ColorMode {
  return typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
}

export interface MonokProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Design Pack id. */
  design?: string;
  /** Color theme inside the Design Pack. */
  preset?: SolidPresetName | (string & {});
  /** `system` follows the operating system setting. */
  mode?: ColorMode | 'system';
}

/** Applies a Design Pack, preset and color mode to everything inside it, including popups. */
export const MonokProvider = React.forwardRef<HTMLDivElement, MonokProviderProps>(
  function MonokProvider({ design = 'solid', preset = 'crisp', mode = 'light', children, ...rest }, ref) {
    const systemMode = React.useSyncExternalStore<ColorMode>(
      subscribeToColorScheme,
      readColorScheme,
      () => 'light'
    );
    const resolvedMode = mode === 'system' ? systemMode : mode;
    const value = React.useMemo<MonokDesignContextValue>(
      () => ({ design, preset, mode: resolvedMode }),
      [design, preset, resolvedMode]
    );
    return (
      <MonokDesignContext.Provider value={value}>
        <div
          {...rest}
          ref={ref}
          data-mk-design={design}
          data-mk-preset={preset}
          data-mk-mode={resolvedMode}
        >
          {children}
        </div>
      </MonokDesignContext.Provider>
    );
  }
);
