import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import { setup } from './utils';
import { DatePicker } from '@monok-ui/cozy-island/react/date-picker';
import { Drawer } from '@monok-ui/cozy-island/react/drawer';
import { Modal } from '@monok-ui/cozy-island/react/modal';
import { Select } from '@monok-ui/cozy-island/react/select';
import { TimePicker } from '@monok-ui/cozy-island/react/time-picker';

describe('floating panel', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('date panel escapes Modal clipping, Tab enters in both directions, and Escape only closes the panel', async () => {
        const user = setup();
        const onClose = vi.fn();
        render(
            <Modal open typewriter={false} onClose={onClose}>
                <div data-testid="clip" style={{ overflow: 'hidden' }}>
                    <DatePicker />
                </div>
                <button>Next field</button>
            </Modal>
        );
        const trigger = screen.getByRole('combobox');
        await user.click(trigger);
        const panel = screen.getByRole('dialog', { name: 'Choose a date' });
        expect(screen.getByTestId('clip')).not.toContainElement(panel);
        expect(trigger).toHaveAttribute('aria-controls', panel.id);
        await user.click(panel);
        expect(trigger).toHaveFocus();
        await user.tab();
        expect(within(panel).getByRole('button', { name: 'Previous year' })).toHaveFocus();
        await user.tab({ shift: true });
        expect(trigger).toHaveFocus();
        await user.tab();
        await user.keyboard('{Escape}');
        expect(trigger).toHaveFocus();
        await waitFor(() => expect(panel).not.toBeInTheDocument());
        expect(onClose).not.toHaveBeenCalled();
    });

    it('selecting time inside a Drawer does not hit the mask by mistake or lose the pending value', async () => {
        const user = setup();
        const onClose = vi.fn();
        const onChange = vi.fn();
        render(
            <Drawer open onClose={onClose}>
                <div data-testid="clip" style={{ overflow: 'auto' }}>
                    <TimePicker defaultValue="10:00:00" onChange={onChange} minuteStep={15} format="HH:mm" />
                </div>
            </Drawer>
        );
        const trigger = screen.getByRole('combobox');
        await user.click(trigger);
        const panel = screen.getByRole('dialog', { name: 'Choose a time' });
        expect(screen.getByTestId('clip')).not.toContainElement(panel);
        await user.click(within(panel).getByRole('button', { name: '45 minutes' }));
        await user.click(within(panel).getByRole('button', { name: 'OK' }));
        expect(onChange).toHaveBeenCalledWith('10:45:00');
        expect(trigger).toHaveFocus();
        await waitFor(() => expect(panel).not.toBeInTheDocument());
        expect(onClose).not.toHaveBeenCalled();
    });

    it('Tab on the last panel button jumps to the item after the original form, and exiting buttons leave the Tab order', async () => {
        const user = setup();
        render(
            <>
                <TimePicker />
                <button>Next field</button>
            </>
        );
        await user.click(screen.getByRole('combobox'));
        const panel = screen.getByRole('dialog');
        within(panel).getByRole('button', { name: 'OK' }).focus();
        await user.tab();
        expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
        expect(panel.parentElement).toHaveAttribute('inert');
        await waitFor(() => expect(panel).not.toBeInTheDocument());
    });

    it.each([
        { name: 'DatePicker', Picker: DatePicker },
        { name: 'TimePicker', Picker: TimePicker },
    ])('$name Shift+Tab returns to the modal footer when on the first item of the dialog', async ({ Picker }) => {
        const user = setup();
        render(
            <Modal open typewriter={false} footer={<button>Save</button>}>
                <Picker />
                <button>Next field</button>
            </Modal>
        );
        const trigger = screen.getByRole('combobox');
        await user.click(trigger);
        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
        await user.tab();
        expect(trigger).toHaveFocus();
    });

    it('syncs the panel when expanding content above only shifts trigger position, and stops measuring after unmount', async () => {
        const { unmount } = render(<Select options={[{ key: 'a', label: 'A' }]} />);
        const trigger = screen.getByRole('combobox');
        const rect = vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 80, 100, 40));
        await setup().click(trigger);
        const layer = screen.getByRole('listbox').parentElement!;
        expect(layer).toHaveStyle({ top: '126px' });
        rect.mockReturnValue(new DOMRect(40, 170, 100, 40));
        await waitFor(() => expect(layer).toHaveStyle({ top: '216px' }));
        unmount();
        rect.mockClear();
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        expect(rect).not.toHaveBeenCalled();
    });

    it('controlled panel responds to visual viewport changes and removes listeners on unmount', () => {
        const viewport = Object.assign(new EventTarget(), { offsetLeft: 10, offsetTop: 30, width: 320, height: 600 });
        vi.stubGlobal('visualViewport', viewport);
        const { rerender } = render(<DatePicker open={false} range />);
        const trigger = screen.getByRole('combobox');
        const rect = vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 280, 100, 40));
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(600);
        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(280);
        rerender(<DatePicker open range />);
        const layer = screen.getByRole('dialog').parentElement!;
        expect(layer).toHaveStyle({ top: '326px', left: '10px', maxWidth: '320px', overflow: 'auto' });
        viewport.height = 360;
        viewport.dispatchEvent(new Event('resize'));
        expect(layer).toHaveStyle({ top: '30px', maxHeight: '244px' });
        rerender(<DatePicker open={false} range />);
        rect.mockClear();
        viewport.dispatchEvent(new Event('scroll'));
        window.dispatchEvent(new Event('resize'));
        expect(rect).not.toHaveBeenCalled();
        expect(layer).not.toBeInTheDocument();
    });

    function mockVisibility() {
        let change!: (visible: boolean) => void;
        const disconnect = vi.fn();
        vi.stubGlobal(
            'IntersectionObserver',
            class {
                constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
                    change = (visible) => callback([{ isIntersecting: visible }]);
                }
                observe() {}
                disconnect = disconnect;
            }
        );
        return { report: (visible: boolean) => act(() => change(visible)), disconnect };
    }

    it('closes the menu and disconnects observation after the Select trigger scrolls out of its container', async () => {
        const { report, disconnect } = mockVisibility();
        render(<Select options={[{ key: 'a', label: 'A' }]} />);
        await setup().click(screen.getByRole('combobox'));
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        report(true);
        report(false);
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(disconnect).toHaveBeenCalled();
    });

    it('when a drawer and a controlled panel enter together, initial invisibility does not emit a close request', async () => {
        const { report } = mockVisibility();
        const onOpenChange = vi.fn();
        render(
            <Drawer open>
                <TimePicker open onOpenChange={onOpenChange} />
            </Drawer>
        );
        const panel = screen.getByRole('dialog', { name: 'Choose a time' });
        await waitFor(() => expect(panel).toBeVisible());
        report(false);
        expect(panel).not.toBeVisible();
        report(true);
        expect(panel).toBeVisible();
        expect(panel.parentElement).not.toHaveAttribute('inert');
        report(false);
        await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
        expect(onOpenChange).toHaveBeenCalledOnce();
    });
});
