import React from 'react';
import { act, screen } from '@testing-library/react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';
import { Modal } from '@monok-ui/cozy-island/react/modal';
import { useNotification } from '@monok-ui/cozy-island/react/notification';
import { ThemeProvider } from '@monok-ui/cozy-island/react/theme';

function Notice() {
    const [api, holder] = useNotification();
    React.useEffect(() => {
        api.success({ message: 'Notification', duration: 0 });
    }, [api]);
    return holder;
}

it.each([
    { name: 'Notification', overlay: <Notice />, role: 'status', open: true },
    { name: 'Closed drawer', overlay: <Drawer open={false} />, role: 'dialog', open: false },
    { name: 'Open drawer', overlay: <Drawer open title="Drawer" />, role: 'dialog', open: true },
    { name: 'Open dialog', overlay: <Modal open title="Modal" typewriter={false} />, role: 'dialog', open: true },
])('$name keeps typed content and original DOM nodes during hydration', async ({ overlay, role, open }) => {
    const app = (
        <ThemeProvider theme="dark">
            {overlay}
            <input defaultValue="" />
        </ThemeProvider>
    );
    const container = document.createElement('div');
    try {
        vi.stubGlobal('window', undefined);
        vi.stubGlobal('document', undefined);
        container.innerHTML = renderToString(app);
    } finally {
        vi.unstubAllGlobals();
    }
    document.body.appendChild(container);
    const input = container.querySelector('input')!;
    input.value = 'Typed before the script loaded';
    const originalOverflow = document.body.style.overflow;
    const onRecoverableError = vi.fn();
    let root: Root | undefined;
    try {
        await act(async () => {
            root = hydrateRoot(container, app, { onRecoverableError });
        });
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(container.querySelector('input')).toBe(input);
        expect(input).toHaveValue('Typed before the script loaded');

        const panel = screen.getByRole(role, { hidden: !open });
        expect(container).not.toContainElement(panel);
        expect(panel.closest('[data-theme]')).toHaveAttribute('data-theme', 'dark');
        if (!open) expect(panel).toHaveAttribute('aria-hidden', 'true');
        if (role === 'dialog' && open) {
            expect(document.body.style.overflow).toBe('hidden');
            expect(panel.contains(document.activeElement)).toBe(true);
        } else {
            expect(document.body.style.overflow).toBe(originalOverflow);
        }
    } finally {
        act(() => root?.unmount());
        container.remove();
    }
    expect(document.body.style.overflow).toBe(originalOverflow);
});
