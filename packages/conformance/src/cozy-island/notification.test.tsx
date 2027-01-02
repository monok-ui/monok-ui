import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Notification, notificationDestroy } from '../../../../styles/cozy-island/dist/react/internal/notification/notification-portal.js';

const wait = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const getContainer = (): HTMLElement | null => document.querySelector('[data-mk-overlay-exempt]');

const waitForContainer = async (): Promise<HTMLElement> => {
    return waitFor(() => {
        const el = getContainer();
        if (!el) throw new Error('notification root not mounted yet');
        return el;
    });
};

const waitForGone = async (text: string): Promise<void> => {
    await waitFor(
        () => {
            expect(screen.queryByText(text)).not.toBeInTheDocument();
        },
        { timeout: 2000 }
    );
};

describe('Notification', () => {
    beforeEach(async () => {
        notificationDestroy();
        await wait();
        // wait for all exit animations from the previous test to finish (avoid stale timers affecting new tests)
        await wait(300);
    });

    afterEach(async () => {
        notificationDestroy();
        await wait(300);
    });

    describe('static method mounting and rendering', () => {
        it('creates notification root container in body after first open', async () => {
            expect(getContainer()).toBeNull();
            act(() => {
                Notification.info('hello');
            });
            const root = await waitForContainer();
            expect(root).not.toBeNull();
            await waitFor(() => {
                expect(screen.getByText('hello')).toBeInTheDocument();
            });
        });

        it('renders string shorthand as message', async () => {
            act(() => {
                Notification.success('Short message');
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('Short message')).toBeInTheDocument();
            });
        });

        it('renders message + description for object config', async () => {
            act(() => {
                Notification.info({ message: 'Title', description: 'A longer description' });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('Title')).toBeInTheDocument();
                expect(screen.getByText('A longer description')).toBeInTheDocument();
            });
        });

        it('applies corresponding class for different types', async () => {
            act(() => {
                Notification.success('s');
                Notification.error('e');
                Notification.warning('w');
                Notification.info('i');
            });
            await waitForContainer();
            await waitFor(() => {
                const root = getContainer()!;
                const items = root.querySelectorAll(`.mk-island-notification`);
                expect(items.length).toBe(4);
                expect(items[0]!.className).toContain('mk-island-notification-type-success');
                expect(items[1]!.className).toContain('mk-island-notification-type-error');
                expect(items[2]!.className).toContain('mk-island-notification-type-warning');
                expect(items[3]!.className).toContain('mk-island-notification-type-info');
            });
        });
    });

    describe('position grouping', () => {
        it('mounts notification in top group by default when position=top', async () => {
            act(() => {
                Notification.info({ message: 'top' });
            });
            await waitForContainer();
            await waitFor(() => {
                const topGroup = document.querySelector(`.mk-island-notification-position-top`);
                expect(topGroup).not.toBeNull();
                expect(topGroup).toHaveAttribute('data-position', 'top');
            });
        });

        it('routes position=topRight to topRight group', async () => {
            act(() => {
                Notification.info({ message: 'right', position: 'topRight' });
            });
            await waitForContainer();
            await waitFor(() => {
                const group = document.querySelector(`.mk-island-notification-position-top-right`);
                expect(group).not.toBeNull();
            });
        });

        it('routes position=bottom to bottom group, placement=bottom', async () => {
            act(() => {
                Notification.info({ message: 'b', position: 'bottom' });
            });
            await waitForContainer();
            await waitFor(() => {
                const group = document.querySelector(`.mk-island-notification-position-bottom`);
                expect(group).not.toBeNull();
                const card = group!.querySelector(`.mk-island-notification`) as HTMLElement;
                expect(card.className).toContain('mk-island-notification-placement-bottom');
            });
        });
    });

    describe('closing behavior', () => {
        it('removes from DOM after exit animation when clicking close button', async () => {
            const user = userEvent.setup();
            act(() => {
                Notification.info({ message: 'close me' });
            });
            await waitForContainer();
            const closeBtn = await screen.findByLabelText('Close');
            // jest-dom v6: explicit role and accessible name check
            expect(closeBtn).toHaveRole('button');
            expect(closeBtn).toHaveAccessibleName('Close');
            await user.click(closeBtn);
            await waitForGone('close me');
        });

        it('auto-closes and calls onClose after short duration', async () => {
            const onClose = vi.fn();
            act(() => {
                Notification.info({ message: 'auto', duration: 0.5, onClose });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('auto')).toBeInTheDocument();
            });
            await waitForGone('auto');
            expect(onClose).toHaveBeenCalled();
        }, 3000);

        it('destroy() closes all notifications', async () => {
            act(() => {
                Notification.info('a');
                Notification.success('b');
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('a')).toBeInTheDocument();
                expect(screen.getByText('b')).toBeInTheDocument();
            });
            act(() => {
                notificationDestroy();
            });
            await waitForGone('a');
            await waitForGone('b');
        });

        it('destroy(key) closes only the specified key', async () => {
            act(() => {
                Notification.info({ message: 'keep', key: 'k1' });
                Notification.info({ message: 'remove', key: 'k2' });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('keep')).toBeInTheDocument();
                expect(screen.getByText('remove')).toBeInTheDocument();
            });
            act(() => {
                notificationDestroy('k2');
            });
            await waitForGone('remove');
            expect(screen.getByText('keep')).toBeInTheDocument();
        });

        it('destroy() synchronously calls onClose on removed items (matching click close / duration expiry contract)', async () => {
            const onCloseA = vi.fn();
            const onCloseB = vi.fn();
            act(() => {
                Notification.info({ message: 'a', onClose: onCloseA });
                Notification.success({ message: 'b', onClose: onCloseB });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('a')).toBeInTheDocument();
                expect(screen.getByText('b')).toBeInTheDocument();
            });
            act(() => {
                notificationDestroy();
            });
            // destroy() is synchronous, so onClose should fire immediately (without waiting for the 250ms exit animation)
            expect(onCloseA).toHaveBeenCalledTimes(1);
            expect(onCloseB).toHaveBeenCalledTimes(1);
        });

        it('destroy(key) synchronously calls onClose for that item without affecting other keys', async () => {
            const onCloseK1 = vi.fn();
            const onCloseK2 = vi.fn();
            act(() => {
                Notification.info({ message: 'k1 msg', key: 'k1', onClose: onCloseK1 });
                Notification.info({ message: 'k2 msg', key: 'k2', onClose: onCloseK2 });
            });
            await waitForContainer();
            act(() => {
                notificationDestroy('k2');
            });
            expect(onCloseK2).toHaveBeenCalledTimes(1);
            expect(onCloseK1).not.toHaveBeenCalled();
        });

        it('upload scenario: subsequent open with same key after destroy does not recreate (dismissed closure signaled via onClose)', async () => {
            // reproduces the user scenario: clicking "simulate upload progress" then immediately clicking "destroy close all",
            // previously 50% / 100% still appeared - because destroy did not call onClose, so dismissed was never signaled.
            // after the fix destroy() calls onClose synchronously, setting dismissed to true so later open calls all return.
            const uploadKey = 'upload-destroy';
            let dismissed = false;
            const onCloseMock = vi.fn(() => {
                dismissed = true;
            });
            const open = (msg: string) => {
                if (dismissed) return;
                Notification.info({
                    message: msg,
                    key: uploadKey,
                    duration: 0,
                    onClose: onCloseMock,
                });
            };

            act(() => {
                open('Uploading 0%');
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('Uploading 0%')).toBeInTheDocument();
            });

            // immediately destroy all (simulate user clicking "destroy close all")
            act(() => {
                notificationDestroy();
            });
            // onClose has already been triggered synchronously by destroy
            expect(onCloseMock).toHaveBeenCalledTimes(1);
            expect(dismissed).toBe(true);
            await waitForGone('Uploading 0%');

            // simulate queued setTimeout calls at 300ms / 600ms -> dismissed is already true -> all return
            act(() => {
                open('Uploading 50%');
                open('Uploaded 100%');
            });
            await wait(400);
            expect(screen.queryByText('Uploading 50%')).not.toBeInTheDocument();
            expect(screen.queryByText('Uploaded 100%')).not.toBeInTheDocument();
        });
    });

    describe('onClick and clickable state', () => {
        it('clicking notification body triggers callback when onClick is configured', async () => {
            const user = userEvent.setup();
            const onClick = vi.fn();
            act(() => {
                Notification.info({ message: 'click me', onClick });
            });
            await waitForContainer();
            const card = await screen.findByText('click me');
            await user.click(card);
            expect(onClick).toHaveBeenCalled();
        });

        it('adds role=button and tabIndex=0 when onClick is set', async () => {
            act(() => {
                Notification.info({ message: 'kb', onClick: () => {} });
            });
            await waitForContainer();
            const card = (await screen.findByText('kb')).closest(`.mk-island-notification`) as HTMLElement;
            expect(card).toHaveAttribute('role', 'button');
            expect(card).toHaveAttribute('tabindex', '0');
            // jest-dom v6: explicit role and accessible name (text content) check
            expect(card).toHaveRole('button');
            expect(card).toHaveAccessibleName('kb');
        });

        it('triggers onClick on Enter key', async () => {
            const user = userEvent.setup();
            const onClick = vi.fn();
            act(() => {
                Notification.info({ message: 'kb', onClick });
            });
            await waitForContainer();
            const card = (await screen.findByText('kb')).closest(`.mk-island-notification`) as HTMLElement;
            card.focus();
            await user.keyboard('{Enter}');
            expect(onClick).toHaveBeenCalled();
        });
    });

    describe('key updates', () => {
        it('stale exit callback cannot delete new entry when update is already in store before React rerenders', () => {
            vi.useFakeTimers();
            try {
                const onClose = vi.fn();
                act(() => Notification.info({ key: 'job', message: 'old', duration: 1, onClose }));
                act(() => vi.advanceTimersByTime(1000));
                act(() => {
                    Notification.info({ key: 'job', message: 'new', duration: 0 });
                    vi.advanceTimersByTime(300);
                });
                expect(screen.getByText('new')).toBeInTheDocument();
                expect(onClose).not.toHaveBeenCalled();
            } finally {
                vi.useRealTimers();
            }
        });

        it('updating same key during exit cancels old exit and restarts countdown with the same duration', () => {
            vi.useFakeTimers();
            try {
                const oldClose = vi.fn();
                const nextClose = vi.fn();
                act(() => Notification.info({ key: 'job', message: 'old', duration: 1, onClose: oldClose }));
                act(() => vi.advanceTimersByTime(1000));
                expect(screen.getByRole('status')).toHaveClass('mk-island-notification-leaving');
                act(() => Notification.success({ key: 'job', message: 'new', duration: 1, onClose: nextClose }));
                expect(screen.getByRole('status')).not.toHaveClass('mk-island-notification-leaving');
                act(() => vi.advanceTimersByTime(999));
                expect(screen.getByText('new')).toBeInTheDocument();
                expect(nextClose).not.toHaveBeenCalled();
                act(() => vi.advanceTimersByTime(1));
                act(() => vi.advanceTimersByTime(300));
                expect(screen.queryByText('new')).toBeNull();
                expect(oldClose).not.toHaveBeenCalled();
                expect(nextClose).toHaveBeenCalledTimes(1);
            } finally {
                vi.useRealTimers();
            }
        });

        it('second open with same key takes update branch (still only 1 item)', async () => {
            act(() => {
                Notification.info({ message: 'first', key: 'same' });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('first')).toBeInTheDocument();
            });
            act(() => {
                Notification.info({ message: 'second', key: 'same' });
            });
            await waitFor(() => {
                const root = getContainer()!;
                const items = root.querySelectorAll(`.mk-island-notification`);
                expect(items.length).toBe(1);
                expect(screen.getByText('second')).toBeInTheDocument();
                expect(screen.queryByText('first')).not.toBeInTheDocument();
            });
        });

        it('after user closes, later open with same key does not recreate (controlled by caller dismissed closure)', async () => {
            // simulate "upload progress": same key + onClose sets flag so queued setTimeout calls no longer open
            const uploadKey = 'upload-test';
            let dismissed = false;
            const open = (msg: string) => {
                if (dismissed) return;
                Notification.info({
                    message: msg,
                    key: uploadKey,
                    duration: 0,
                    onClose: () => {
                        dismissed = true;
                    },
                });
            };

            const user = userEvent.setup();
            act(() => {
                open('Uploading 0%');
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('Uploading 0%')).toBeInTheDocument();
            });

            // user clicks close icon
            const closeBtn = screen.getByLabelText('Close');
            await user.click(closeBtn);
            await waitForGone('Uploading 0%');

            // simulate queued 50% / 100% setTimeout calls arriving -> dismissed is already true, no longer opens
            act(() => {
                open('Uploading 50%');
                open('Uploaded 100%');
            });
            // does not reappear even after LEAVE_MS
            await wait(400);
            expect(screen.queryByText('Uploading 50%')).not.toBeInTheDocument();
            expect(screen.queryByText('Uploaded 100%')).not.toBeInTheDocument();
        });

        it('race: closeIcon onClick sets dismissed immediately to avoid resurrection by same key during 250ms exit animation', async () => {
            // user actually clicks the span inside closeIcon, so queued updates must be blocked before bubbling to the outer button.
            const user = userEvent.setup();
            const uploadKey = 'upload-race';
            let dismissed = false;
            const markDismissed = () => {
                dismissed = true;
            };
            const open = (msg: string) => {
                if (dismissed) return;
                Notification.info({
                    message: msg,
                    key: uploadKey,
                    duration: 0,
                    closeIcon: <span onClick={markDismissed}>×</span>,
                    onClose: () => {
                        dismissed = true;
                    },
                });
            };

            act(() => {
                open('race-0');
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByText('race-0')).toBeInTheDocument();
            });

            // reproduce real browser behavior: click closeIcon span (inside the close button),
            // span.onClick sets dismissed=true synchronously, then bubbles to button.onClick -> setLeaving(true)
            const closeBtn = screen.getByLabelText('Close');
            const closeIcon = within(closeBtn).getByText('×');
            await user.click(closeIcon);

            // immediately (without waiting for exit) open 'race-50' / 'race-100' - dismissed is already true, returns early
            act(() => {
                open('race-50');
                open('race-100');
            });
            // [key] synchronous assertion: neither text should be in the DOM right now.
            // in the old implementation (setting flag only in onClose): open updated the leaving item in store in place to race-50/100,
            // so queryByText would find them here and fail the assertion.
            expect(screen.queryByText('race-50')).not.toBeInTheDocument();
            expect(screen.queryByText('race-100')).not.toBeInTheDocument();
            // race-0 is still exiting and remains in the DOM (leaving class)
            // confirm it also disappears after the exit animation finishes
            await waitForGone('race-0');
            expect(screen.queryByText('race-50')).not.toBeInTheDocument();
            expect(screen.queryByText('race-100')).not.toBeInTheDocument();
        });
    });

    describe('btn slot', () => {
        it('renders custom action button when btn is configured', async () => {
            act(() => {
                Notification.info({
                    message: 'with action',
                    btn: <button data-testid="custom-btn">Action</button>,
                });
            });
            await waitForContainer();
            await waitFor(() => {
                expect(screen.getByTestId('custom-btn')).toBeInTheDocument();
            });
        });
    });
});
