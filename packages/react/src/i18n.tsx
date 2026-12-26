'use client';

import * as React from 'react';
import { createTranslator, type MonokMessages, type MonokTranslator } from '@monok-ui/core';

const DEFAULT_TRANSLATOR = createTranslator('en-US');

const MonokI18nContext = React.createContext<MonokTranslator>(DEFAULT_TRANSLATOR);

export interface MonokI18nProviderProps {
  /** BCP-47 locale. Built-in messages cover English, Simplified Chinese and Arabic. */
  locale?: string;
  /** Overrides for individual built-in messages. */
  messages?: Partial<MonokMessages>;
  /** The part of the app that uses this language. */
  children: React.ReactNode;
}

/** Supplies the built-in text (placeholders, close buttons) in the reader's language. */
export function MonokI18nProvider({
  locale = 'en-US',
  messages,
  children,
}: MonokI18nProviderProps): React.ReactElement {
  const translator = React.useMemo(() => createTranslator(locale, messages), [locale, messages]);
  return <MonokI18nContext.Provider value={translator}>{children}</MonokI18nContext.Provider>;
}

export function useMonokI18n(): MonokTranslator {
  return React.useContext(MonokI18nContext);
}
