import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { setup } from './utils';
import { ThemeProvider } from '@monok-ui/cozy-island/react/theme';
import { ThemeScript } from '../../../../styles/cozy-island/dist/react/internal/theme-script.js';
import { useTheme } from '../../../../styles/cozy-island/dist/react/internal/theme-context.js';
import { Select } from '@monok-ui/cozy-island/react/select';
import { Modal } from '@monok-ui/cozy-island/react/modal';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';
import { Notification, useNotification } from '@monok-ui/cozy-island/react/notification';

const Probe = () => {
    const { theme, resolvedTheme, setTheme } = useTheme();
    return (
        <button onClick={() => setTheme('dark')}>
            {theme}/{resolvedTheme}
        </button>
    );
};
const html = document.documentElement;
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    delete html.dataset.theme;
    html.style.removeProperty('--mk-island-primary-color');
});

describe('ThemeProvider', () => {
    it('stays light without Provider or configured preferences and does not take over the host page', async () => {
        const user = setup();
        const page = render(<Probe />);
        expect(screen.getByText('light/light')).toBeVisible();
        page.rerender(
            <ThemeProvider>
                <Probe />
            </ThemeProvider>
        );
        await user.click(screen.getByText('light/light'));
        expect(screen.getByText('dark/dark').closest('[data-theme]')).toHaveAttribute(
            'data-theme',
            'dark'
        );
        expect(html).not.toHaveAttribute('data-theme');
        expect(localStorage.length).toBe(0);
    });

    it('controlled preference only emits a request and waits for parent update', async () => {
        const user = setup();
        const change = vi.fn();
        localStorage.setItem('mode', 'dark');
        const page = render(
            <ThemeProvider theme="light" storageKey="mode" onThemeChange={change}>
                <Probe />
            </ThemeProvider>
        );
        await user.click(screen.getByText('light/light'));
        expect(change).toHaveBeenCalledWith('dark');
        expect(screen.getByText('light/light')).toBeVisible();
        page.rerender(
            <ThemeProvider theme="dark">
                <Probe />
            </ThemeProvider>
        );
        expect(screen.getByText('dark/dark')).toBeVisible();
    });

    it('global mode reads preferences, syncs cross-page updates and deletions, and restores original attributes and variables on unmount', async () => {
        const user = setup();
        html.dataset.theme = 'system';
        html.style.setProperty('--mk-island-primary-color', 'red', 'important');
        localStorage.setItem('mode', 'dark');
        const page = render(
            <React.StrictMode>
                <ThemeProvider global storageKey="mode" tokens={{ '--mk-island-primary-color': 'gold' }}>
                    <Probe />
                </ThemeProvider>
            </React.StrictMode>
        );
        expect(html.dataset.theme).toBe('dark');
        // The variables are set on the outermost .mk-island, so the ones on html are left alone.
        const scope = page.container.querySelector<HTMLElement>('.mk-island')!;
        expect(scope.style.getPropertyValue('--mk-island-primary-color')).toBe('gold');
        expect(scope).not.toHaveAttribute('data-theme');
        act(() => {
            window.dispatchEvent(new StorageEvent('storage', { key: 'mode', newValue: null }));
        });
        expect(html.dataset.theme).toBe('light');
        localStorage.clear();
        await user.click(screen.getByText('light/light'));
        expect(localStorage.getItem('mode')).toBe('dark');
        act(() => {
            window.dispatchEvent(new StorageEvent('storage', { key: null }));
        });
        expect(html.dataset.theme).toBe('light');
        page.unmount();
        expect(html.dataset.theme).toBe('system');
        expect(html.style.getPropertyValue('--mk-island-primary-color')).toBe('red');
        expect(html.style.getPropertyPriority('--mk-island-primary-color')).toBe('important');
    });
    it('allows in-memory switching when storage is unavailable', async () => {
        const user = setup();
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        render(
            <ThemeProvider storageKey="mode">
                <Probe />
            </ThemeProvider>
        );
        await user.click(screen.getByText('light/light'));
        expect(screen.getByText('dark/dark')).toBeVisible();
    });

    it('follows system changes and removes the listener after manual selection', async () => {
        const user = setup();
        const target = new EventTarget();
        const remove = vi.spyOn(target, 'removeEventListener');
        const media = Object.assign(target, { matches: false });
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => media)
        );
        render(
            <ThemeProvider defaultTheme="system">
                <Probe />
            </ThemeProvider>
        );
        expect(screen.getByText('system/light')).toBeVisible();
        act(() => {
            media.matches = true;
            media.dispatchEvent(new Event('change'));
        });
        await user.click(screen.getByText('system/dark'));
        expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
        expect(screen.getByText('dark/dark')).toBeVisible();
    });

    it('global overlays directly inherit the document theme and CSS overrides', async () => {
        const user = setup();
        render(
            <ThemeProvider global theme="dark">
                <Select options={[{ key: 'one', label: 'Cherry' }]} />
            </ThemeProvider>
        );
        await user.click(screen.getByRole('combobox'));
        expect(screen.getByRole('listbox').closest('[data-theme]')).toBe(html);
    });

    it('dropdown menus of a local theme inherit parent overrides and can switch while open', async () => {
        const user = setup();
        const app = (dark: boolean) => (
            <ThemeProvider theme="light" tokens={{ '--mk-island-text-color': 'tan' }}>
                <ThemeProvider theme={dark ? 'dark' : 'light'} tokens={{ '--mk-island-select-popup-bg': 'plum' }}>
                    <Select options={[{ key: 'one', label: 'Cherry' }]} />
                </ThemeProvider>
            </ThemeProvider>
        );
        const page = render(app(true));
        await user.click(screen.getByRole('combobox'));
        const panel = screen.getByRole('listbox').closest<HTMLElement>('[data-theme]')!;
        expect(page.container).not.toContainElement(panel);
        expect(panel.dataset.theme).toBe('dark');
        expect(panel.style.getPropertyValue('--mk-island-select-popup-bg')).toBe('plum');
        expect(panel.style.getPropertyValue('--mk-island-text-color')).toBe('tan');
        page.rerender(app(false));
        expect(panel.dataset.theme).toBe('light');
    });

    it.each([Modal, Drawer])('overlays keep scope and variables', async (Dialog) => {
        render(
            <ThemeProvider theme="dark" tokens={{ '--mk-island-bg-surface': 'olive' }}>
                <Dialog open>Popup</Dialog>
            </ThemeProvider>
        );
        const panel = (await screen.findByRole('dialog')).closest<HTMLElement>('[data-theme]')!;
        expect(panel.dataset.theme).toBe('dark');
        expect(panel.style.getPropertyValue('--mk-island-bg-surface')).toBe('olive');
    });

    it('local and static notifications in the same spot share layout space while isolating keys and themes per instance', async () => {
        const user = setup();
        const Notice = ({ name }: { name: string }) => {
            const [api, holder] = useNotification();
            return (
                <>
                    {holder}
                    <button onClick={() => api.success({ message: name, key: 'same', duration: 0 })}>{name}</button>
                </>
            );
        };
        const app = (dark: boolean) => (
            <>
                <ThemeProvider theme={dark ? 'dark' : 'light'}>
                    <Notice name="Mo" />
                </ThemeProvider>
                <ThemeProvider theme="light">
                    <Notice name="Tu" />
                </ThemeProvider>
            </>
        );
        const page = render(app(true));
        await user.click(screen.getByRole('button', { name: 'Mo' }));
        await user.click(screen.getByRole('button', { name: 'Tu' }));
        act(() => Notification.success({ message: 'Static', key: 'same', duration: 0 }));
        const notices = screen.getAllByRole('status');
        expect(notices).toHaveLength(3);
        const stack = notices[0]!.parentElement;
        expect(stack).toHaveAttribute('data-position', 'top');
        expect(notices[1]!.parentElement).toBe(stack);
        expect(notices[2]!.parentElement).toBe(stack);
        expect(notices[0]).toHaveAttribute('data-theme', 'dark');
        expect(notices[1]).toHaveAttribute('data-theme', 'light');
        expect(notices[2]).not.toHaveAttribute('data-theme');
        page.rerender(app(false));
        expect(notices[0]).toHaveAttribute('data-theme', 'light');
        page.unmount();
        expect(screen.getByRole('status')).toHaveTextContent('Static');
        act(() => Notification.destroy());
        expect(document.querySelector('[data-mk-overlay-exempt]')).toBeNull();
    });

    it('inline head script carries a nonce and storage keys cannot prematurely close the script tag', () => {
        const markup = renderToStaticMarkup(<ThemeScript nonce="abc" storageKey="</script><img>" />);
        expect(markup).toContain('nonce="abc"');
        expect(markup).not.toContain('<img>');
        expect(markup.match(/<\/script>/g)).toHaveLength(1);
    });
});
