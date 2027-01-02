import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';

describe('Drawer', () => {
    it('excludes dialog from accessibility tree when open=false (aria-hidden=true)', () => {
        render(<Drawer open={false}>content</Drawer>);
        // drawer stays in DOM; when closed, dialog has aria-hidden="true" to exclude it from the accessibility tree
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders into body via portal with role="dialog" + aria-modal when open=true', () => {
        render(
            <Drawer open title="Title">
                <p data-testid="body">body content</p>
            </Drawer>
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
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(
            <Drawer open onClose={onClose}>
                content
            </Drawer>
        );
        const mask = screen.getByRole('dialog').parentElement!;
        await user.click(mask);
        expect(onClose).toHaveBeenCalled();
    });

    it('does not call onClose when clicking mask with maskClosable=false', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(
            <Drawer open maskClosable={false} onClose={onClose}>
                content
            </Drawer>
        );
        const mask = screen.getByRole('dialog').parentElement!;
        await user.click(mask);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('does not bubble click on drawer content to trigger onClose', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(
            <Drawer open onClose={onClose}>
                <p>inside</p>
            </Drawer>
        );
        await user.click(screen.getByText('inside'));
        expect(onClose).not.toHaveBeenCalled();
    });

    it('calls onClose on Esc', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(
            <Drawer open onClose={onClose}>
                content
            </Drawer>
        );
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalled();
    });

    it('applies directional class name for placement', () => {
        const { rerender } = render(
            <Drawer open placement="left">
                x
            </Drawer>
        );
        expect(screen.getByRole('dialog')).toHaveClass('mk-island-drawer-panel-left');

        rerender(
            <Drawer open placement="top">
                x
            </Drawer>
        );
        expect(screen.getByRole('dialog')).toHaveClass('mk-island-drawer-panel-top');

        rerender(
            <Drawer open placement="bottom">
                x
            </Drawer>
        );
        expect(screen.getByRole('dialog')).toHaveClass('mk-island-drawer-panel-bottom');
    });

    it('applies width to panel (right placement)', () => {
        render(
            <Drawer open width={400}>
                body
            </Drawer>
        );
        expect(screen.getByRole('dialog')).toHaveStyle({ width: '400px' });
    });

    it('applies height to panel (bottom placement)', () => {
        render(
            <Drawer open placement="bottom" height={250}>
                body
            </Drawer>
        );
        expect(screen.getByRole('dialog')).toHaveStyle({ height: '250px' });
    });

    it('pushes back non-fixed body children when pushBackground is enabled by default', async () => {
        const content = document.createElement('div');
        content.textContent = 'page content';
        document.body.appendChild(content);
        render(
            <Drawer open>
                <p>drawer</p>
            </Drawer>
        );
        // transform is applied asynchronously via requestAnimationFrame
        await waitFor(() => {
            expect(content.style.transform).toBe('scale(0.94)');
        });
        expect(content.style.borderRadius).toBe('14px');
        expect(content.style.overflow).toBe('hidden');
        // perf regression: do not add filter to background; it is non-composited and forces full-screen subtree re-rasterization,
        // causing stutter on first open and smooth thereafter; depth is handled by scale + border-radius + dimmed mask.
        expect(content.style.filter).toBe('');
        // promote to compositor layer before animation starts to avoid first-frame compositing round-trip
        expect(content.style.willChange).toBe('transform');
        // regression: portal wrapper itself must not be pushed back (otherwise transform breaks inner fixed panel positioning)
        const portalWrapper = screen.getByRole('dialog').closest('body > *') as HTMLElement;
        expect(portalWrapper).toBeTruthy();
        expect(portalWrapper.style.transform).toBe('');
        document.body.removeChild(content);
    });

    it.each(['lower first', 'upper first'])('multiple drawers share pushed background and the last drawer restores original styles when %s', async (order) => {
        const view = (first: boolean, second: boolean) => (
            <>
                <Drawer open={first}>First layer</Drawer>
                <Drawer open={second}>Second layer</Drawer>
            </>
        );
        const { container, rerender } = render(view(false, false));
        const original = {
            transform: 'translateY(2px)',
            overflow: 'auto',
            borderRadius: '8px',
            transition: 'opacity 1s',
            willChange: 'opacity',
        };
        Object.assign(container.style, original);
        rerender(view(true, false));
        await waitFor(() => expect(container.style.transform).toBe('scale(0.94)'));
        rerender(view(true, true));
        rerender(view(order === 'upper first', order === 'lower first'));
        expect(container.style.transform).toBe('scale(0.94)');
        expect(container.style.overflow).toBe('hidden');
        rerender(view(false, false));
        await waitFor(() => expect(container).toHaveStyle(original));
    });

    it('still restores original values after reopening drawer before transition styles are restored', async () => {
        const { container, rerender } = render(<Drawer open={false} />);
        container.style.transition = 'opacity 1s';
        rerender(<Drawer open />);
        rerender(<Drawer open={false} />);
        rerender(<Drawer open />);
        await waitFor(() => expect(container.style.transform).toBe('scale(0.94)'));
        rerender(<Drawer open={false} />);
        await waitFor(() => expect(container.style.transition).toBe('opacity 1s'));
        expect(container.style.willChange).toBe('');
    });

    it('does not push background when pushBackground=false', () => {
        const content = document.createElement('div');
        content.textContent = 'page content';
        document.body.appendChild(content);
        render(
            <Drawer open pushBackground={false}>
                <p>drawer</p>
            </Drawer>
        );
        expect(content.style.transform).toBe('');
        document.body.removeChild(content);
    });

    it('restores original background element styles after closing', async () => {
        const content = document.createElement('div');
        content.textContent = 'page content';
        document.body.appendChild(content);
        const { rerender } = render(
            <Drawer open>
                <p>drawer</p>
            </Drawer>
        );
        await waitFor(() => {
            expect(content.style.transform).toBe('scale(0.94)');
        });
        rerender(
            <Drawer open={false}>
                <p>drawer</p>
            </Drawer>
        );
        expect(content.style.transform).toBe('');
        expect(content.style.filter).toBe('');
        expect(content.style.borderRadius).toBe('');
        expect(content.style.overflow).toBe('');
        // will-change is restored together with transition on the next frame
        await waitFor(() => {
            expect(content.style.willChange).toBe('');
        });
        document.body.removeChild(content);
    });

    it('renders footer when provided', () => {
        render(
            <Drawer open footer={<button>ok</button>}>
                body
            </Drawer>
        );
        expect(screen.getByText('ok')).toBeInTheDocument();
    });

    it('does not render footer by default', () => {
        render(<Drawer open>body</Drawer>);
        // body exists, no footer container (footer class query is empty)
        expect(screen.getByRole('dialog').querySelector(`.mk-island-drawer-footer`)).toBeNull();
    });

    describe('a11y', () => {
        it('links aria-labelledby to title', () => {
            render(
                <Drawer open title="Hi title">
                    <p>Hi content</p>
                </Drawer>
            );
            const dialog = screen.getByRole('dialog');
            const labelledBy = dialog.getAttribute('aria-labelledby');
            expect(labelledBy).toBeTruthy();
            expect(document.getElementById(labelledBy!)).toHaveTextContent('Hi title');
            // jest-dom v6: derive accessible name from aria-labelledby
            expect(dialog).toHaveAccessibleName('Hi title');
        });

        it('omits aria-labelledby when there is no title', () => {
            render(<Drawer open>body</Drawer>);
            expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-labelledby');
        });

        it('close button has aria-label="Close" and calls onClose', async () => {
            const user = userEvent.setup();
            const onClose = vi.fn();
            render(
                <Drawer open title="t" onClose={onClose}>
                    body
                </Drawer>
            );
            const closeBtn = screen.getByLabelText('Close');
            expect(closeBtn).toBeInTheDocument();
            // jest-dom v6: explicit role and accessible name check
            expect(closeBtn).toHaveRole('button');
            expect(closeBtn).toHaveAccessibleName('Close');
            await user.click(closeBtn);
            expect(onClose).toHaveBeenCalled();
        });

        it('moves focus into drawer on open (onto the first focusable element)', async () => {
            const Host = () => {
                const [open, setOpen] = useState(false);
                return (
                    <>
                        <button data-testid="trigger" onClick={() => setOpen(true)}>
                            open
                        </button>
                        <Drawer open={open} onClose={() => setOpen(false)}>
                            <button data-testid="inside">inside</button>
                        </Drawer>
                    </>
                );
            };
            const user = userEvent.setup();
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
                        <Drawer open={open} onClose={() => setOpen(false)}>
                            <button data-testid="inside">inside</button>
                        </Drawer>
                    </>
                );
            };
            const user = userEvent.setup();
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
            const user = userEvent.setup();
            render(
                <Drawer open title="t">
                    <button data-testid="b1">b1</button>
                    <button data-testid="b2">b2</button>
                </Drawer>
            );
            // close button is the first focusable element
            await waitFor(() => {
                expect(screen.getByLabelText('Close')).toHaveFocus();
            });
            await user.tab();
            expect(screen.getByTestId('b1')).toHaveFocus();
            await user.tab();
            expect(screen.getByTestId('b2')).toHaveFocus();
            await user.tab();
            // pressing Tab at the end should trap back to the first item (close button)
            expect(screen.getByLabelText('Close')).toHaveFocus();
        });

        it('Shift+Tab focus trap: wraps from first element back to last', async () => {
            const user = userEvent.setup();
            render(
                <Drawer open title="t">
                    <button data-testid="b1">b1</button>
                    <button data-testid="b2">b2</button>
                </Drawer>
            );
            await waitFor(() => {
                expect(screen.getByLabelText('Close')).toHaveFocus();
            });
            await user.tab({ shift: true });
            expect(screen.getByTestId('b2')).toHaveFocus();
        });
    });

    describe('text selection', () => {
        it('panel chrome is not selectable (mask / title / close button / footer buttons)', () => {
            render(
                <Drawer open title="Island settings" footer={<button>OK</button>}>
                    <p data-testid="para">Body content</p>
                </Drawer>
            );
            const dialog = screen.getByRole('dialog');
            const mask = dialog.parentElement!;
            const title = screen.getByText('Island settings');
            const closeBtn = screen.getByLabelText('Close');
            const footer = dialog.querySelector(`.mk-island-drawer-footer`)!;

            expect(getComputedStyle(mask).userSelect).toBe('none');
            expect(getComputedStyle(title).userSelect).toBe('none');
            expect(getComputedStyle(closeBtn).userSelect).toBe('none');
            expect(getComputedStyle(footer).userSelect).toBe('none');
        });

        it('content area stays selectable (users can copy text inside the drawer)', () => {
            render(
                <Drawer open title="t">
                    <p data-testid="para">Body content</p>
                </Drawer>
            );
            const body = screen.getByRole('dialog').querySelector(`.mk-island-drawer-body`)!;
            expect(getComputedStyle(body).userSelect).toBe('text');
        });
    });
});
