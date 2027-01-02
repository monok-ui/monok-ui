import { createContext, useContext, useMemo } from 'react';
import { MESSAGES, type Messages } from '../../shared/messages.js';

/** What `ThemeProvider` replaces. */
export const MessagesContext = createContext<Partial<Messages> | undefined>(undefined);

/** The built-in text, with what the provider and then the component itself replace. */
export function useMessages(own?: Partial<Messages>): Messages {
  const shared = useContext(MessagesContext);
  return useMemo(() => ({ ...MESSAGES, ...shared, ...own }), [shared, own]);
}
