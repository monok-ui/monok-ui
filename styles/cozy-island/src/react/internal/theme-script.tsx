'use client';

import React from 'react';
import type { ThemeMode } from './theme-context.js';

export interface ThemeScriptProps {
    /** Matches the initial mode of the global ThemeProvider. */
    defaultTheme?: ThemeMode;
    /** Matches the storage key of the global ThemeProvider. */
    storageKey?: string;
    /** Script nonce for the Content Security Policy. */
    nonce?: string;
}

export const ThemeScript: React.FC<ThemeScriptProps> = ({ defaultTheme = 'light', storageKey, nonce }) => {
    // script is an HTML raw-text element, so a closing tag inside the storage key must not terminate the script early.
    const args = JSON.stringify([defaultTheme, storageKey]).replace(/</g, '\\u003c');
    const code = `(function(mode,key){try{var saved=key&&localStorage.getItem(key);if(saved==="dark"||saved==="light"||saved==="system")mode=saved}catch(e){}document.documentElement.setAttribute("data-theme",mode)}).apply(null,${args});`;
    return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
};
ThemeScript.displayName = 'ThemeScript';
