import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TimePicker } from '@monok-ui/cozy-island/react/time-picker';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

/** panel has an exit animation (0.2s); wait for it to finish and unmount before asserting */
const expectPanelClosed = async () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

describe('TimePicker', () => {
    describe('rendering', () => {
        it('renders placeholder text', () => {
            render(<TimePicker placeholder="Choose a time" />);
            expect(screen.getByText('Choose a time')).toBeInTheDocument();
        });

        it('displays controlled value according to format', () => {
            render(<TimePicker value="09:08:07" format="HH[h]mm[m]" />);
            expect(screen.getByText('09h08m')).toBeInTheDocument();
        });

        it('format supports dayjs core time tokens', () => {
            render(<TimePicker value="09:08:07" format="h:mm A" />);
            expect(screen.getByText('9:08 AM')).toBeInTheDocument();
        });

        it('format supports bracketed literals', () => {
            render(<TimePicker value="09:08:07" format="[Now] HH:mm" />);
            expect(screen.getByText('Now 09:08')).toBeInTheDocument();
        });

        it('parsing accepts 1-2 digit fields', () => {
            render(<TimePicker value="9:08:7" />);
            expect(screen.getByText('09:08:07')).toBeInTheDocument();
        });

        it('parsing accepts omitted seconds', () => {
            render(<TimePicker value="9:08" />);
            expect(screen.getByText('09:08:00')).toBeInTheDocument();
        });

        it('out-of-range hour, minute or second falls back to placeholder text', () => {
            render(<TimePicker value="24:00:00" />);
            expect(screen.getByText('Select a time')).toBeInTheDocument();
        });

        it('invalid value falls back to placeholder text', () => {
            render(<TimePicker value="not-a-time" />);
            expect(screen.getByText('Select a time')).toBeInTheDocument();
        });

        it('applies size / status classes', () => {
            render(<TimePicker size="large" status="error" />);
            const trigger = screen.getByRole('combobox');
            expect(trigger).toHaveClass('mk-island-time-picker-trigger-large');
            expect(trigger).toHaveClass('mk-island-time-picker-trigger-error');
        });
    });

    describe('open and select', () => {
        it('clicking the trigger expands the panel', async () => {
            const user = setup();
            render(<TimePicker />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
        });

        it('clicking blank area inside the popup does not close the panel', async () => {
            const user = setup();
            render(<TimePicker defaultValue="08:00:00" />);
            await user.click(screen.getByRole('combobox'));
            // click the panel itself (non-interactive blank area)
            await user.click(screen.getByRole('dialog'));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
        });

        it('selecting hour, minute and second then clicking OK commits and closes', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker defaultValue="08:00:00" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: '10 hours' }));
            await user.click(screen.getByRole('button', { name: '30 minutes' }));
            await user.click(screen.getByRole('button', { name: '45 seconds' }));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith('10:30:45');
            await expectPanelClosed();
        });

        it('controlled mode: calls back on OK without writing back to internal state', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(
                <ControlledHost<string | null, string | null> initial="08:00:00" onChange={onChange}>
                    {({ value, onChange: set }) => <TimePicker value={value ?? undefined} onChange={(v) => set(v)} />}
                </ControlledHost>
            );
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: '12 hours' }));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenLastCalledWith('12:00:00');
        });

        it('OK only closes the panel without calling back when the value has not changed', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker defaultValue="08:00:00" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
            await expectPanelClosed();
        });

        it('Now button sets the current time', async () => {
            // keep real setTimeout - userEvent internal delays and panel animations both rely on real timers.
            // this way dayjs() inside the component and assertions read the same fixed moment, unaffected by real clock second rollovers.
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 2, 4, 13, 51, 17));
            try {
                const user = setup();
                render(<TimePicker defaultValue="08:00:00" />);
                await user.click(screen.getByRole('combobox'));
                await user.click(screen.getByRole('button', { name: 'Now' }));
                expect(screen.getByText('13:51:17')).toBeInTheDocument();
            } finally {
                vi.useRealTimers();
            }
        });
    });

    describe('disabled / clear / stepping', () => {
        it('disabled cannot expand', async () => {
            const user = setup();
            render(<TimePicker disabled />);
            const trigger = screen.getByRole('combobox');
            expect(trigger).toHaveAttribute('aria-disabled', 'true');
            await user.click(trigger);
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });

        it('allowClear shows the clear button and clears', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker defaultValue="08:00:00" allowClear onChange={onChange} />);
            await user.click(screen.getByRole('button', { name: 'Clear time' }));
            expect(onChange).toHaveBeenCalledWith(null);
            expect(screen.getByText('Select a time')).toBeInTheDocument();
        });

        it('minuteStep filters minute options by step', async () => {
            const user = setup();
            render(<TimePicker minuteStep={15} />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('button', { name: '15 minutes' })).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: '10 minutes' })).not.toBeInTheDocument();
        });

        it('does not show the seconds column and narrows the panel when format omits ss', async () => {
            const user = setup();
            render(<TimePicker format="HH:mm" />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.queryByRole('button', { name: '45 seconds' })).not.toBeInTheDocument();
            expect(screen.getByRole('button', { name: '10 hours' })).toBeInTheDocument();
            expect(screen.getByRole('dialog')).toHaveClass('mk-island-time-picker-panel-no-seconds');
        });

        it('ss inside bracketed literals does not show the seconds column', async () => {
            const user = setup();
            render(<TimePicker format="HH:mm [ss]" />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.queryByRole('button', { name: '45 seconds' })).not.toBeInTheDocument();
            expect(screen.getByRole('dialog')).toHaveClass('mk-island-time-picker-panel-no-seconds');
        });
    });

    describe('keyboard interaction', () => {
        it('Enter on an hour option only updates the pending value and commits once OK is focused', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            screen.getByRole('button', { name: '9 hours' }).focus();
            await user.keyboard('{Enter}');
            expect(onChange).not.toHaveBeenCalled();
            screen.getByRole('button', { name: 'OK' }).focus();
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledWith('09:00:00');
            await expectPanelClosed();
        });

        it('after Tab focus, Enter opens and Esc closes', async () => {
            const user = setup();
            render(<TimePicker />);
            await user.tab();
            await user.keyboard('{Enter}');
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            await user.keyboard('{Escape}');
            await expectPanelClosed();
        });

        it('pressing Enter during exit after Esc cancel does not commit the pending time', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker defaultValue="08:00:00" onChange={onChange} />);
            const trigger = screen.getByRole('combobox');
            await user.click(trigger);
            await user.click(screen.getByRole('button', { name: '9 hours' }));
            await user.keyboard('{Escape}{Enter}');
            await expectPanelClosed();
            expect(onChange).not.toHaveBeenCalled();
            expect(trigger).toHaveTextContent('08:00:00');
            expect(trigger).toHaveFocus();
        });

        it('Enter inside the panel commits the pending time (closes only if unchanged)', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<TimePicker defaultValue="08:00:00" onChange={onChange} />);
            await user.tab();
            await user.keyboard('{Enter}');
            await user.keyboard('{Enter}');
            expect(onChange).not.toHaveBeenCalled();
            await expectPanelClosed();
        });
    });
});
