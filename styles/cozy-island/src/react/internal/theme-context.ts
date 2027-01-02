import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import type { CSSProperties, RefObject } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = Exclude<ThemeMode, 'system'>;
/** A variable of the theme, such as `--mk-island-primary-color`. */
export type ThemeToken = `--mk-island-${string}`;
export type ThemeTokens = Partial<Record<ThemeToken, string>>;

export interface ThemeContextValue {
    /** User preference. */
    theme: ThemeMode;
    /** Currently active color scheme. */
    resolvedTheme: ResolvedTheme;
    /** In controlled mode only triggers onThemeChange. */
    setTheme: (theme: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
    theme: 'light',
    resolvedTheme: 'light',
    setTheme: () => {},
});

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);

export interface PortalScope {
    'data-theme'?: string;
    dir?: 'ltr' | 'rtl';
    style?: CSSProperties & ThemeTokens;
}

/** What a portal takes with it from the `ThemeProvider` around. */
export const PortalThemeContext = createContext<PortalScope>({});

/** The variables a global `ThemeProvider` sets, for notifications opened from outside React. */
export const globalTokens: { current?: ThemeTokens } = {};

const idle = () => () => {};
const watch = (listener: () => void) => {
    const observer = new MutationObserver(listener);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'dir'], subtree: true });
    return () => observer.disconnect();
};

/** The theme and the text direction at `from`, where they differ from those at the end of the page. */
function readSurroundings(from: Element | null): string {
    if (!from) return '|';
    const themed = from.closest('[data-theme]');
    const theme = themed && !themed.contains(document.body) ? themed.getAttribute('data-theme') : '';
    const dir = getComputedStyle(from).direction;
    return `${theme}|${dir && dir !== getComputedStyle(document.body).direction ? dir : ''}`;
}

/**
 * The attributes a portal needs at the end of the page to look as it would at `from`, kept up with
 * while it is `there`.
 */
export function usePortalScope(from: RefObject<Element | null>, there: boolean): PortalScope {
    const scope = useContext(PortalThemeContext);
    const surroundings = useSyncExternalStore(
        there ? watch : idle,
        () => (there ? readSurroundings(from.current) : '|'),
        () => '|'
    );
    return useMemo(() => {
        const [theme, dir] = surroundings.split('|');
        return { ...scope, 'data-theme': theme || scope['data-theme'], dir: (dir as 'ltr' | 'rtl' | '') || scope.dir };
    }, [scope, surroundings]);
}
