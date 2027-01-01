'use client';

import * as React from 'react';
import { toReactProps, type DomPartProps } from '@monok-ui/dom';
import { createStyleTranslator, DEFAULT_MESSAGES, type Messages, type Translator } from '../shared/messages.js';
import type { ColorMode, PresetName } from './types.js';

export type { ColorMode, PresetName, Messages, Translator };
export { DEFAULT_MESSAGES };

export interface ThemeContextValue extends Translator {
  mode?: ColorMode;
  preset?: string;
}

const DEFAULT_TRANSLATOR = createStyleTranslator();
const DEFAULT_THEME: ThemeContextValue = {
  locale: 'en-US',
  direction: 'ltr',
  messages: { ...DEFAULT_MESSAGES },
  t: DEFAULT_TRANSLATOR.t,
};

export const ThemeContext = React.createContext<ThemeContextValue>(DEFAULT_THEME);

export interface ThemeProps {
  /** Force `light` or `dark`. Omit to follow `prefers-color-scheme`. */
  mode?: ColorMode | 'system';
  /** Preset name inside Sculpted Solid. Omit to use the default preset. */
  preset?: PresetName;
  /** Overrides for built-in English UI text. */
  messages?: Partial<Messages>;
  /** The part of the app it applies to. */
  children: React.ReactNode;
}

/** Optional theme provider. Components work without it, following `prefers-color-scheme`. */
export function Theme({ mode, preset, messages, children }: ThemeProps): React.ReactElement {
  const parent = React.useContext(ThemeContext);
  const resolvedMode = mode === 'system' ? undefined : (mode ?? parent.mode);
  const resolvedPreset = preset ?? parent.preset;
  const value = React.useMemo<ThemeContextValue>(() => {
    const mergedOverrides = messages ? { ...parent.messages, ...messages } : parent.messages;
    const translator = createStyleTranslator(mergedOverrides);
    return {
      mode: resolvedMode,
      preset: resolvedPreset,
      locale: 'en-US',
      direction: 'ltr',
      messages: translator.messages,
      t: translator.t,
    };
  }, [resolvedMode, resolvedPreset, messages, parent.messages]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}

/** Computes the prefixed class name for a scope + part. */
export function partClass(scope: string, part?: string): string {
  if (!part || part === 'root') return 'mk-solid-' + scope;
  return 'mk-solid-' + scope + '-' + part;
}

/** Adds the style prefix class (and theme root class/attributes for root/popup parts) to a DOM part. */
export function toPartProps(
  part: DomPartProps,
  theme?: ThemeContextValue,
  forceRoot = false
): Record<string, unknown> {
  const base = toReactProps(part);
  const scope = part.attrs['data-scope'];
  const partName = part.attrs['data-part'];
  const scopeStr = typeof scope === 'string' ? scope : undefined;
  const partStr = typeof partName === 'string' ? partName : undefined;
  const isRoot = forceRoot || (theme !== undefined && (partStr === 'root' || partStr === 'trigger'));
  const classes: string[] = [];
  if (isRoot) classes.push('mk-solid');
  if (scopeStr) classes.push(partClass(scopeStr, partStr));
  if (typeof base.className === 'string' && base.className) classes.push(base.className);
  if (classes.length > 0) base.className = classes.join(' ');
  if (isRoot && theme) {
    if (theme.mode) base['data-mode'] = theme.mode;
    if (theme.preset) base['data-preset'] = theme.preset;
  }
  return base;
}

/** Returns root attrs (`className`, `data-mode`, `data-preset`, `data-scope`, `data-part`). */
export function rootAttrs(
  scope: string,
  theme: ThemeContextValue,
  className?: string,
  part = 'root'
): Record<string, unknown> {
  const cls = ['mk-solid', partClass(scope, part), className].filter(Boolean).join(' ');
  return {
    'data-scope': scope,
    'data-part': part,
    className: cls,
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
}
