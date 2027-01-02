import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { deferred, setup } from './utils';
import { Suspense, useState } from 'react';
import { Modal } from '@monok-ui/cozy-island/react/modal';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';
import { Select } from '@monok-ui/cozy-island/react/select';
import { Image } from '@monok-ui/cozy-island/react/image';
import { Upload } from '@monok-ui/cozy-island/react/upload';
import { Pagination } from '@monok-ui/cozy-island/react/pagination';

describe('Modal', () => {
    // clear body.overflow in beforeEach instead of afterEach: RTL automatic cleanup (unmount)
    // restores overflow to the value saved before locking, and it runs after afterEach - clearing in afterEach gets overwritten.
    beforeEach(() => {
        document.body.style.overflow = '';
    });

    it('does not render when open=false', () => {
        render(<Modal open={false}>content</Modal>);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('applies shaped outer frame class by default (when variant is omitted)', () => {
        render(
            <Modal open typewriter={false}>
                content
            </Modal>
        );
        const dialog = screen.getByRole('dialog');
        expect(dialog.className).toContain('mk-island-modal-blob');
        expect(dialog.querySelector('[class*="mk-island-modal-blob-clipped"]')).not.toBeNull();
    });

    it('variant="default" uses a regular rounded rectangle without the blob variant class', () => {
        render(
            <Modal open variant="default" typewriter={false}>
                content
            </Modal>
        );
        const dialog = screen.getByRole('dialog');
        expect(dialog.className).not.toContain('mk-island-modal-blob');
        const clipped = dialog.querySelector('[class*="mk-island-modal-blob-clipped"]');
        expect(clipped).toBeNull();
    });

    it('variant="blob" has the class of the hand-cut shape', () => {
        render(
            <Modal open variant="blob" typewriter={false}>
                content
            </Modal>
        );
        const dialog = screen.getByRole('dialog');
        expect(dialog.className).toContain('mk-island-modal-blob');
        expect(dialog.querySelector('[class*="mk-island-modal-blob-clipped"]')).not.toBeNull();
    });

    it('renders into body via portal with role="dialog" when open=true', () => {
        render(
            <Modal open title="Title" typewriter={false}>
                <p data-testid="body">body content</p>
            </Modal>
        );
        const dialog = screen.getByRole('dialog');
        expect(dialog).toBeInTheDocument();
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        // jest-dom v6: explicit role and accessible name check
        expect(dialog).toHaveRole('dialog');
        expect(dialog).toHaveAccessibleName('Title');
        expect(screen.getByText('Title')).toBeInTheDocument();
        expect(screen.getByTestId('body')).toBeInTheDocument();
    });

    it('calls onClose when clicking mask (maskClosable by default)', async () => {
        const user = setup();
        const onClose = vi.fn();
        const { container: _container } = render(
            <Modal open onClose={onClose} typewriter={false}>
                content
            </Modal>
        );
        // mask is inside the portal, not container; find it via dialog parent
        const dialog = screen.getByRole('dialog');
        const mask = dialog.parentElement!;
        await user.click(mask);
        expect(onClose).toHaveBeenCalled();
    });

    it('does not call onClose when clicking mask with maskClosable=false', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open maskClosable={false} onClose={onClose} typewriter={false}>
                content
            </Modal>
        );
        const mask = screen.getByRole('dialog').parentElement!;
        await user.click(mask);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('does not bubble click on dialog content to trigger onClose', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open onClose={onClose} typewriter={false}>
                <p>inside</p>
            </Modal>
        );
        await user.click(screen.getByText('inside'));
        expect(onClose).not.toHaveBeenCalled();
    });

    it('calls onClose on Esc', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open onClose={onClose} typewriter={false}>
                content
            </Modal>
        );
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalled();
    });

    it('default footer renders cancel/confirm with working callbacks', async () => {
        const user = setup();
        const onClose = vi.fn();
        const onOk = vi.fn();
        render(
            <Modal open onClose={onClose} onOk={onOk} typewriter={false}>
                body
            </Modal>
        );
        await user.click(screen.getByText('Cancel'));
        expect(onClose).toHaveBeenCalled();
        await user.click(screen.getByText('OK'));
        expect(onOk).toHaveBeenCalled();
    });

    it('does not render default buttons when footer={null}', () => {
        render(
            <Modal open footer={null} typewriter={false}>
                body
            </Modal>
        );
        expect(screen.queryByText('Cancel')).not.toBeInTheDocument();
        expect(screen.queryByText('OK')).not.toBeInTheDocument();
    });

    it('applies width to dialog node', () => {
        render(
            <Modal open width={400} typewriter={false}>
                body
            </Modal>
        );
        expect(screen.getByRole('dialog')).toHaveStyle({ width: '400px' });
    });

    describe('a11y', () => {
        it('links aria-labelledby / aria-describedby to title and body', () => {
            render(
                <Modal open title="Hi title" typewriter={false}>
                    <p>Hi content</p>
                </Modal>
            );
            const dialog = screen.getByRole('dialog');
            const labelledBy = dialog.getAttribute('aria-labelledby');
            const describedBy = dialog.getAttribute('aria-describedby');
            expect(labelledBy).toBeTruthy();
            expect(describedBy).toBeTruthy();
            expect(document.getElementById(labelledBy!)).toHaveTextContent('Hi title');
            expect(document.getElementById(describedBy!)).toHaveTextContent('Hi content');
            // jest-dom v6: derive accessible name/description from aria-labelledby / aria-describedby
            expect(dialog).toHaveAccessibleName('Hi title');
            expect(dialog).toHaveAccessibleDescription('Hi content');
        });

        it('omits aria-labelledby when there is no title', () => {
            render(
                <Modal open typewriter={false}>
                    body
                </Modal>
            );
            expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-labelledby');
        });

        it('moves focus into dialog on open (onto the first focusable element)', async () => {
            const Host = () => {
                const [open, setOpen] = useState(false);
                return (
                    <>
                        <button data-testid="trigger" onClick={() => setOpen(true)}>
                            open
                        </button>
                        <Modal open={open} onClose={() => setOpen(false)} typewriter={false}>
                            <button data-testid="inside">inside</button>
                        </Modal>
                    </>
                );
            };
            const user = setup();
            render(<Host />);
            await user.click(screen.getByTestId('trigger'));
            await waitFor(() => {
                expect(screen.getByTestId('inside')).toHaveFocus();
            });
        });

        it('returns focus to trigger element on close', async () => {
            const Host = () => {
                const [open, setOpen] = useState(false);
                return (
                    <>
                        <button data-testid="trigger" onClick={() => setOpen(true)}>
                            open
                        </button>
                        <Modal open={open} onClose={() => setOpen(false)} typewriter={false}>
                            <button data-testid="inside">inside</button>
                        </Modal>
                    </>
                );
            };
            const user = setup();
            render(<Host />);
            const trigger = screen.getByTestId('trigger');
            await user.click(trigger);
            await waitFor(() => {
                expect(screen.getByTestId('inside')).toHaveFocus();
            });
            await user.keyboard('{Escape}');
            await waitFor(() => {
                expect(trigger).toHaveFocus();
            });
        });

        it('Tab focus trap: wraps from last element back to first', async () => {
            const user = setup();
            render(
                <Modal open typewriter={false} footer={null}>
                    <button data-testid="b1">b1</button>
                    <button data-testid="b2">b2</button>
                </Modal>
            );
            await waitFor(() => {
                expect(screen.getByTestId('b1')).toHaveFocus();
            });
            await user.tab();
            expect(screen.getByTestId('b2')).toHaveFocus();
            await user.tab();
            // pressing Tab at the end should trap back to the first item
            expect(screen.getByTestId('b1')).toHaveFocus();
        });

        it('Shift+Tab focus trap: wraps from first element back to last', async () => {
            const user = setup();
            render(
                <Modal open typewriter={false} footer={null}>
                    <button data-testid="b1">b1</button>
                    <button data-testid="b2">b2</button>
                </Modal>
            );
            await waitFor(() => {
                expect(screen.getByTestId('b1')).toHaveFocus();
            });
            await user.tab({ shift: true });
            expect(screen.getByTestId('b2')).toHaveFocus();
        });
    });

    describe('text selection', () => {
        it('modal chrome is not selectable (mask / title / close button / footer buttons)', () => {
            render(
                <Modal open title="Island settings" typewriter={false}>
                    <p>Body content</p>
                </Modal>
            );
            const dialog = screen.getByRole('dialog');
            const mask = dialog.parentElement!;
            const title = screen.getByText('Island settings');
            const footer = dialog.querySelector(`.mk-island-modal-footer`)!;

            expect(getComputedStyle(mask).userSelect).toBe('none');
            expect(getComputedStyle(title).userSelect).toBe('none');
            expect(getComputedStyle(footer).userSelect).toBe('none');
        });

        it('content area stays selectable (users can copy text inside the modal)', () => {
            render(
                <Modal open title="t" typewriter={false}>
                    <p>Body content</p>
                </Modal>
            );
            const body = screen.getByRole('dialog').querySelector(`.mk-island-modal-body`)!;
            expect(getComputedStyle(body).userSelect).toBe('text');
        });
    });

    it('only the inner layer handles Tab and Escape for concurrently mounted nested overlays', async () => {
        const user = setup();
        const onClose = vi.fn();
        const Host = () => {
            const [open, setOpen] = useState(true);
            return (
                <Modal open typewriter={false} onClose={onClose}>
                    <button>Outer button</button>
                    <Drawer open={open} onClose={() => setOpen(false)}>
                        <button>First</button>
                        <button>Last</button>
                    </Drawer>
                </Modal>
            );
        };
        render(<Host />);
        const first = screen.getByRole('button', { name: 'First' });
        await waitFor(() => expect(first).toHaveFocus());
        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
        await user.tab();
        expect(first).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Outer button' })).toHaveFocus();
        expect(document.body.style.overflow).toBe('hidden');
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('hands Tab and Escape to outer overlay while Suspense hides inner modal and back to inner after restore', async () => {
        const user = setup();
        const loading = deferred<void>();
        const outer = vi.fn();
        const inner = vi.fn();
        function Pause(): never {
            throw loading.promise;
        }
        const view = (suspended: boolean) => (
            <Modal open typewriter={false} onClose={outer} footer={null}>
                <button>Outer first</button>
                <button>Outer last</button>
                <Suspense fallback="Loading">
                    <Modal open typewriter={false} onClose={inner}>
                        <button>Inner button</button>
                    </Modal>
                    {suspended && <Pause />}
                </Suspense>
            </Modal>
        );
        const { rerender } = render(view(false));
        rerender(view(true));
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        await user.click(screen.getByRole('button', { name: 'Outer last' }));
        await user.tab();
        expect(screen.getByRole('button', { name: 'Outer first' })).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(outer).toHaveBeenCalledTimes(1);
        expect(inner).not.toHaveBeenCalled();
        rerender(view(false));
        await user.keyboard('{Escape}');
        expect(inner).toHaveBeenCalledTimes(1);
        expect(outer).toHaveBeenCalledTimes(1);
    });

    it('releases scroll lock and keyboard handling when Suspense hides the only modal and relocks on restore', async () => {
        const user = setup();
        const loading = deferred<void>();
        const onClose = vi.fn();
        function Pause(): never {
            throw loading.promise;
        }
        const fallback = (
            <>
                <button>Try again</button>
                <button>Back</button>
            </>
        );
        const view = (suspended: boolean) => (
            <Suspense fallback={fallback}>
                <Modal open typewriter={false} onClose={onClose} />
                {suspended && <Pause />}
            </Suspense>
        );
        document.body.style.overflow = 'auto';
        const { rerender, unmount } = render(view(false));
        rerender(view(true));
        expect(document.body.style.overflow).toBe('auto');
        await user.click(screen.getByRole('button', { name: 'Try again' }));
        await user.tab();
        expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        rerender(view(false));
        expect(document.body.style.overflow).toBe('hidden');
        unmount();
        expect(document.body.style.overflow).toBe('auto');
    });

    it('returns focus to trigger inside drawer after inner modal closes and rerender does not alter stacking order', async () => {
        const user = setup();
        const closeDrawer = vi.fn();
        const Host = () => {
            const [open, setOpen] = useState(false);
            return (
                <Drawer open onClose={() => closeDrawer()}>
                    <button onClick={() => setOpen(true)}>Open modal</button>
                    <Modal open={open} typewriter={false} onClose={() => setOpen(false)}>
                        <button>Modal content</button>
                    </Modal>
                </Drawer>
            );
        };
        const { rerender } = render(<Host />);
        const opener = screen.getByRole('button', { name: 'Open modal' });
        await user.click(opener);
        rerender(<Host />);
        await user.keyboard('{Escape}');
        expect(closeDrawer).not.toHaveBeenCalled();
        expect(opener).toHaveFocus();
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
    });

    it('pagination menu escapes modal content clipping and clicking an option does not close the modal', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open typewriter={false} onClose={onClose}>
                <Pagination total={100} showSizeChanger />
            </Modal>
        );
        await user.click(screen.getByRole('combobox', { name: /\/ page/ }));
        expect(screen.getByRole('dialog')).not.toContainElement(screen.getByRole('listbox'));
        await user.click(screen.getByRole('option', { name: '20 / page' }));
        expect(screen.getByRole('combobox', { name: /Items per page, 20/ })).toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
    });

    it('Escape consumed by Select and pagination dropdowns does not close Modal', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open typewriter={false} onClose={onClose}>
                <Select options={[{ key: 'a', label: 'A' }]} />
                <Pagination total={100} showSizeChanger />
            </Modal>
        );
        for (const trigger of [screen.getAllByRole('combobox')[0], screen.getByRole('combobox', { name: /\/ page/ })]) {
            await user.click(trigger!);
            expect(trigger).toHaveAttribute('aria-expanded', 'true');
            await user.keyboard('{Escape}');
            expect(onClose).not.toHaveBeenCalled();
            await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
        }
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('skips hidden input when Upload is the first control and cycles Tab both ways across visible controls only', async () => {
        const user = setup();
        render(
            <Modal open typewriter={false} footer={null}>
                <Upload aria-label="Upload" />
                <button>Last</button>
                <div style={{ display: 'none' }}>
                    <button>Hidden button</button>
                </div>
                <button style={{ visibility: 'hidden' }}>Invisible button</button>
            </Modal>
        );
        const first = screen.getByRole('button', { name: 'Upload' });
        const last = screen.getByRole('button', { name: 'Last' });
        expect(first).toHaveFocus();
        await user.tab({ shift: true });
        expect(last).toHaveFocus();
        await user.tab();
        expect(first).toHaveFocus();
    });

    it('image preview takes exclusive keyboard handling and restores modal focus and outer scroll lock on close', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open typewriter={false} onClose={onClose}>
                <Image src="photo.png" alt="Album" />
            </Modal>
        );
        const opener = screen.getByRole('button', { name: 'Album' });
        await user.click(opener);
        await user.tab();
        expect(screen.getByRole('button', { name: 'Close preview' })).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        expect(opener).toHaveFocus();
        expect(document.body.style.overflow).toBe('hidden');
    });

    it('restores original body overflow on close instead of clearing it', () => {
        // consumers often set overflow on body; writing '' unconditionally wipes page styles
        document.body.style.overflow = 'auto';
        const { rerender } = render(
            <Modal open typewriter={false}>
                content
            </Modal>
        );
        expect(document.body.style.overflow).toBe('hidden');
        rerender(
            <Modal open={false} typewriter={false}>
                content
            </Modal>
        );
        expect(document.body.style.overflow).toBe('auto');
    });

    it('nested overlays: drawer keeps background scroll locked after inner modal closes', () => {
        // previously Modal cleanup reset body.overflow to '',
        // allowing the page to scroll while the outer drawer was still open
        const { rerender } = render(
            <Drawer open placement="right">
                <Modal open typewriter={false}>
                    content
                </Modal>
            </Drawer>
        );
        expect(document.body.style.overflow).toBe('hidden');

        rerender(
            <Drawer open placement="right">
                <Modal open={false} typewriter={false}>
                    content
                </Modal>
            </Drawer>
        );
        expect(document.body.style.overflow).toBe('hidden');

        rerender(
            <Drawer open={false} placement="right">
                <Modal open={false} typewriter={false}>
                    content
                </Modal>
            </Drawer>
        );
        expect(document.body.style.overflow).not.toBe('hidden');
    });
});
