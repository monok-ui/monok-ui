'use client';

import React, { useCallback, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';
import { MessagesContext } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { PortalThemeContext, ThemeContext, globalTokens } from './internal/theme-context.js';
import type { ThemeMode, ThemeTokens, ThemeContextValue } from './internal/theme-context.js';

export interface ThemeProviderProps {
    /** Controlled mode. */
    theme?: ThemeMode;
    /** Initial preference for uncontrolled mode, default light. */
    defaultTheme?: ThemeMode;
    /** Triggered when the user switches the preference. */
    onThemeChange?: (theme: ThemeMode) => void;
    /** Applies the theme to html; use only at the application root. */
    global?: boolean;
    /** localStorage key for uncontrolled mode; not persisted when omitted. */
    storageKey?: string;
    /** Override theme variables within this scope. */
    tokens?: ThemeTokens;
    /** Replaces built-in text of every component inside. */
    messages?: Partial<Messages>;
    children?: React.ReactNode;
}

const query = '(prefers-color-scheme: dark)';
const prefersDark = () => window.matchMedia?.(query).matches ?? false;
const light = () => false;
const skip = () => () => {};
function subscribe(listener: () => void) {
    const media = window.matchMedia?.(query);
    if (!media) return skip();
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
}

function preference(value: string | null, fallback: ThemeMode): ThemeMode {
    return value === 'dark' || value === 'light' || value === 'system' ? value : fallback;
}

function applyGlobalTheme(mode: ThemeMode, tokens?: ThemeTokens) {
    const root = document.documentElement;
    const previous = root.getAttribute('data-theme');
    root.dataset.theme = mode;
    const previousTokens = globalTokens.current;
    globalTokens.current = tokens;
    return () => {
        if (previous === null) root.removeAttribute('data-theme');
        else root.dataset.theme = previous;
        globalTokens.current = previousTokens;
    };
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
    theme,
    defaultTheme = 'light',
    onThemeChange,
    storageKey,
    global = false,
    tokens,
    messages,
    children,
}) => {
    const parent = useContext(PortalThemeContext);
    const outerMessages = useContext(MessagesContext);
    const texts = useMemo(() => ({ ...outerMessages, ...messages }), [outerMessages, messages]);
    const [local, setLocal] = useState(defaultTheme);
    const mode = theme ?? local;
    const key = theme === undefined ? storageKey : undefined;
    const follow = mode === 'system';
    const dark = useSyncExternalStore(follow ? subscribe : skip, follow ? prefersDark : light, light);

    useIsomorphicLayoutEffect(() => {
        if (!key) return;
        try {
            const storage = window.localStorage;
            setLocal(preference(storage.getItem(key), defaultTheme));
            const sync = (event: StorageEvent) => {
                if (event.storageArea && event.storageArea !== storage) return;
                if (event.key === key || event.key === null) setLocal(preference(event.newValue, defaultTheme));
            };
            window.addEventListener('storage', sync);
            return () => window.removeEventListener('storage', sync);
        } catch {
            // Private browsing mode may deny storage access; switching still works in memory.
        }
    }, [key, defaultTheme]);

    const setTheme = useCallback(
        (next: ThemeMode) => {
            if (theme === undefined) {
                setLocal(next);
                if (key) {
                    try {
                        window.localStorage.setItem(key, next);
                    } catch {
                        // Even when reading succeeds, writing may fail due to insufficient quota.
                    }
                }
            }
            onThemeChange?.(next);
        },
        [key, theme, onThemeChange]
    );

    useIsomorphicLayoutEffect(() => {
        if (global) return applyGlobalTheme(mode, tokens);
    }, [global, mode, tokens]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme: mode,
            resolvedTheme: mode === 'dark' || dark ? 'dark' : 'light',
            setTheme,
        }),
        [mode, dark, setTheme]
    );

    const scope = useMemo(
        () => ({
            // html already carries a global theme.
            'data-theme': global ? undefined : mode,
            style: { ...parent.style, ...tokens },
        }),
        [global, mode, parent.style, tokens]
    );

    return (
        <ThemeContext.Provider value={value}>
            <PortalThemeContext.Provider value={scope}>
                <MessagesContext.Provider value={texts}>
                    {global && !tokens ? (
                        children
                    ) : (
                        // The outermost .mk-island sets the variables of the theme, so they are replaced on one.
                        <div className="mk-island" data-theme={scope['data-theme']} style={{ display: 'contents', ...scope.style }}>
                            {children}
                        </div>
                    )}
                </MessagesContext.Provider>
            </PortalThemeContext.Provider>
        </ThemeContext.Provider>
    );
};
ThemeProvider.displayName = 'ThemeProvider';
