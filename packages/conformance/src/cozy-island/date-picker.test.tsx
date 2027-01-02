import { MESSAGES } from '@monok-ui/cozy-island/react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { DatePicker } from '@monok-ui/cozy-island/react/date-picker';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

/** panel has an exit animation (0.2s); wait for it to finish and unmount before asserting */
const expectPanelClosed = async () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

describe('DatePicker', () => {
    describe('rendering', () => {
        it('renders placeholder text', () => {
            render(<DatePicker placeholder="Choose a birthday" />);
            expect(screen.getByText('Choose a birthday')).toBeInTheDocument();
        });

        it('displays controlled value according to format', () => {
            render(<DatePicker value="2026-08-10" format="YYYY.MM.DD" />);
            expect(screen.getByText('2026.08.10')).toBeInTheDocument();
        });

        it('invalid value falls back to placeholder text', () => {
            render(<DatePicker value="not-a-date" />);
            expect(screen.getByText('Select a date')).toBeInTheDocument();
        });

        it('valid-format nonexistent date (2026-02-30) falls back to placeholder without overflowing', () => {
            render(<DatePicker value="2026-02-30" />);
            expect(screen.getByText('Select a date')).toBeInTheDocument();
        });

        it('format supports core dayjs tokens (including ddd and time tokens)', () => {
            render(<DatePicker value="2026-08-10" format="ddd, YYYY/MM/DD HH:mm" />);
            expect(screen.getByText('Mon, 2026/08/10 00:00')).toBeInTheDocument();
        });

        it('applies size / status classes', () => {
            render(<DatePicker size="large" status="error" />);
            const trigger = screen.getByRole('combobox');
            expect(trigger).toHaveClass('mk-island-date-picker-trigger-large');
            expect(trigger).toHaveClass('mk-island-date-picker-trigger-error');
        });

        it('supports aria-label accessible label', () => {
            render(<DatePicker aria-label="Choose a birthday" />);
            expect(screen.getByRole('combobox', { name: 'Choose a birthday' })).toBeInTheDocument();
        });
    });

    describe('open and select', () => {
        it('clicking trigger opens panel and clicking outside closes it', async () => {
            const user = setup();
            render(<DatePicker />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            await user.click(document.body);
            await expectPanelClosed();
        });

        it('clicking blank area inside the popup does not close the panel', async () => {
            const user = setup();
            render(<DatePicker defaultValue="2026-08-10" />);
            await user.click(screen.getByRole('combobox'));
            // click the panel itself (non-interactive blank area)
            await user.click(screen.getByRole('dialog'));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
        });

        it('clicking a date only updates pending value; clicking confirm commits and closes', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-08-10" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            // panel stays open after clicking a date, onChange has not fired, and trigger displays pending date
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            expect(screen.getByText('2026-08-15')).toBeInTheDocument();
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith('2026-08-15');
            await expectPanelClosed();
        });

        it('confirming with no pending value only closes panel without callback', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-08-10" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
            await expectPanelClosed();
        });

        it('controlled mode: invokes callback on selection without updating internal state', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(
                <ControlledHost<string | null, string | null> initial="2026-08-10" onChange={onChange}>
                    {({ value, onChange: set }) => (
                        <DatePicker
                            value={value ?? undefined}
                            onChange={(v) => set(typeof v === 'string' ? v : null)}
                        />
                    )}
                </ControlledHost>
            );
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenLastCalledWith('2026-08-15');
        });

        it('controlled open directly opens the panel', () => {
            render(<DatePicker open aria-label="Choose a date" />);
            expect(screen.getByRole('dialog')).toBeInTheDocument();
        });
    });

    describe('disabled / clear', () => {
        it('cannot submit via Today or confirm when all dates are disabled', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker disabledDate={() => true} onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            const today = screen.getByRole('button', { name: 'Today' });
            await user.click(today);
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
            expect(today).toBeDisabled();
        });

        it('cannot submit when pending date becomes disabled before confirmation', async () => {
            const user = setup();
            const onChange = vi.fn();
            const { rerender } = render(<DatePicker defaultValue="2026-01-01" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'January 2, 2026' }));
            rerender(<DatePicker defaultValue="2026-01-01" onChange={onChange} disabledDate={() => true} />);
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
        });

        it('disabled disables the trigger and prevents opening', async () => {
            const user = setup();
            render(<DatePicker disabled />);
            const trigger = screen.getByRole('combobox');
            expect(trigger).toHaveAttribute('aria-disabled', 'true');
            expect(trigger.parentElement).toHaveClass('mk-island-date-picker-wrapper-disabled');
            await user.click(trigger);
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });

        it('disabledDate disables weekend dates and prevents selection', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(
                <DatePicker
                    defaultValue="2026-08-01"
                    onChange={onChange}
                    disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6}
                />
            );
            await user.click(screen.getByRole('combobox'));
            // 2026-08-01 is Saturday and should be disabled
            const weekend = screen.getByRole('button', { name: 'August 1, 2026' });
            expect(weekend).toHaveClass('mk-island-date-picker-day-cell-disabled');
            expect(weekend).toBeDisabled();
            await user.click(weekend);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('allowClear shows clear button, clicking clears value and triggers onChange(null)', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-08-10" allowClear onChange={onChange} />);
            const clear = screen.getByRole('button', { name: 'Clear date' });
            await user.click(clear);
            expect(onChange).toHaveBeenCalledWith(null);
            expect(screen.getByText('Select a date')).toBeInTheDocument();
            // clear button disappears after clearing
            expect(screen.queryByRole('button', { name: 'Clear date' })).not.toBeInTheDocument();
        });

        it('allowClear does not render clear button when value is empty', () => {
            render(<DatePicker allowClear />);
            expect(screen.queryByRole('button', { name: 'Clear date' })).not.toBeInTheDocument();
        });
    });

    describe('keyboard interaction', () => {
        it.each([
            ['2026-01-31', 'PageDown', '2026-02-28'],
            ['2024-03-31', 'PageUp', '2024-02-29'],
        ])('%s pressing %s does not overflow target month', async (start, key, expected) => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue={start} onChange={onChange} />);
            await user.tab();
            await user.keyboard(`{Enter}{${key}}{Enter}`);
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith(expected);
        });

        it('dates and confirm button inside panel each respond to Enter', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-01-01" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            screen.getByRole('button', { name: 'January 9, 2026' }).focus();
            await user.keyboard('{Enter}');
            screen.getByRole('button', { name: 'OK' }).focus();
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledWith('2026-01-09');
            await expectPanelClosed();
        });

        it('after Tab focus, Enter opens and Esc closes', async () => {
            const user = setup();
            render(<DatePicker />);
            await user.tab();
            await user.keyboard('{Enter}');
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            await user.keyboard('{Escape}');
            await expectPanelClosed();
        });

        it('arrow keys move focused date, Enter sets pending, confirm commits', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-08-10" onChange={onChange} />);
            await user.tab();
            await user.keyboard('{Enter}');
            await user.keyboard('{ArrowRight}');
            await user.keyboard('{Enter}'); // set as pending date
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith('2026-08-11');
        });

        it('PageDown switches to next month view', async () => {
            const user = setup();
            render(<DatePicker defaultValue="2026-08-10" />);
            await user.tab();
            await user.keyboard('{Enter}');
            await user.keyboard('{PageDown}');
            expect(screen.getByRole('button', { name: 'Sep 2026' })).toBeInTheDocument();
        });
    });

    describe('year / month / day view switching', () => {
        it('clicking label enters year view, selecting year enters month view, selecting month returns to date view', async () => {
            const user = setup();
            render(<DatePicker defaultValue="2026-08-10" />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'Aug 2026' }));
            await user.click(screen.getByRole('button', { name: '2028' }));
            await user.click(screen.getByRole('button', { name: 'March' }));
            expect(screen.getByRole('button', { name: 'Mar 2028' })).toBeInTheDocument();
        });

        it('Today button: sets today as pending date, confirm commits', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker defaultValue="2026-01-05" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'Today' }));
            // panel stays open after clicking Today, onChange has not fired (only sets pending date)
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalled();
            await expectPanelClosed();
        });

        it.each(['date', 'month'] as const)('clicking Today after midnight uses the date at click time (%s)', async (picker) => {
            vi.useFakeTimers({ toFake: ['Date'] });
            try {
                vi.setSystemTime(new Date('2026-01-31T23:59:57'));
                const user = setup();
                const onChange = vi.fn();
                render(<DatePicker picker={picker} onChange={onChange} />);
                await user.click(screen.getByRole('combobox'));
                await waitFor(() => expect(screen.getByRole('dialog')).toHaveClass('mk-island-date-picker-panel-visible'));
                vi.setSystemTime(new Date('2026-02-01T00:00:01'));
                await user.click(screen.getByRole('button', { name: 'Today' }));
                await user.click(screen.getByRole('button', { name: 'OK' }));
                expect(onChange).toHaveBeenCalledWith(picker === 'month' ? '2026-02' : '2026-02-01');
            } finally {
                vi.useRealTimers();
            }
        });

        it('updates today disabled state and date marker automatically after midnight', () => {
            vi.useFakeTimers();
            try {
                vi.setSystemTime(new Date('2026-02-01T23:59:59'));
                render(<DatePicker open disabledDate={(date) => date.getDate() === 1} />);
                const today = screen.getByRole('button', { name: 'Today' });
                expect(today).toBeDisabled();
                act(() => vi.advanceTimersByTime(100));
                act(() => vi.advanceTimersByTime(1000));
                expect(today).toBeEnabled();
                expect(screen.getByRole('button', { name: 'February 2, 2026' })).toHaveClass('mk-island-date-picker-day-cell-today');
            } finally {
                vi.useRealTimers();
            }
        });

        it('circles today in single date mode', async () => {
            const user = setup();
            const today = new Date();
            const fmt = (d: Date) =>
                `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
            render(<DatePicker defaultValue={fmt(today)} />);
            await user.click(screen.getByRole('combobox'));
            const todayCell = screen.getAllByRole('button', {
                name: MESSAGES.fullDate(today.getFullYear(), today.getMonth(), today.getDate()),
            })[0];
            expect(todayCell).toHaveClass('mk-island-date-picker-day-cell-today');
        });

        it('when month starts on Sunday, grid starts from the 1st without padding previous month', async () => {
            const user = setup();
            // 2026-02-01 is Sunday
            render(<DatePicker value="2026-02-15" />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getAllByRole('button', { name: 'February 1, 2026' }).length).toBeGreaterThan(0);
            expect(screen.queryByRole('button', { name: 'January 31, 2026' })).not.toBeInTheDocument();
        });
    });

    describe('range selection mode', () => {
        it('displays start and end dates in separate columns', () => {
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} />);
            expect(screen.getByText('2026-08-10')).toBeInTheDocument();
            expect(screen.getByText('2026-08-12')).toBeInTheDocument();
        });

        it('two clicks set pending start and end dates, confirm commits and closes', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            // start date confirmed: trigger displays start date, panel stays open waiting for end date
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            expect(screen.getByText('2026-08-15')).toBeInTheDocument();
            expect(screen.getByText('Select a date')).toBeInTheDocument();
            await user.click(screen.getByRole('button', { name: 'August 20, 2026' }));
            // end date is pending, onChange has not fired yet, panel stays open
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith(['2026-08-15', '2026-08-20']);
            await expectPanelClosed();
        });

        it('clicking earlier than start date on second click resets to new start date', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            await user.click(screen.getByRole('button', { name: 'August 10, 2026' }));
            expect(onChange).not.toHaveBeenCalled();
            await user.click(screen.getByRole('button', { name: 'August 12, 2026' }));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith(['2026-08-10', '2026-08-12']);
        });

        it('confirming in range mode with only start selected only closes panel', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
            await expectPanelClosed();
        });

        it('Enter sets pending start and end dates in sequence, confirm commits', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} onChange={onChange} />);
            await user.tab();
            await user.keyboard('{Enter}');
            await user.keyboard('{ArrowRight}'); // 11
            await user.keyboard('{Enter}'); // pending start date
            await user.keyboard('{ArrowRight}'); // 12
            await user.keyboard('{Enter}'); // pending end date
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith(['2026-08-11', '2026-08-12']);
        });

        it('allowClear clears range', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} allowClear onChange={onChange} />);
            await user.click(screen.getByRole('button', { name: 'Clear date' }));
            expect(onChange).toHaveBeenCalledWith(null);
            expect(screen.getByText('Select a date')).toBeInTheDocument();
        });

        it('applies highlight class to selected range endpoints and span', async () => {
            const user = setup();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('button', { name: 'August 10, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-start');
            expect(screen.getByRole('button', { name: 'August 12, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-end');
            expect(screen.getByRole('button', { name: 'August 11, 2026' })).toHaveClass('mk-island-date-picker-day-cell-in-range');
        });

        it('clears old range highlight when starting a new selection', async () => {
            const user = setup();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            // enters new selection phase after click, old [10, 12] range highlight disappears
            expect(screen.getByRole('button', { name: 'August 12, 2026' })).not.toHaveClass('mk-island-date-picker-day-cell-range-end');
            expect(screen.getByRole('button', { name: 'August 15, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-start');
        });

        it('forward hover preview: highlights range from start date to hovered date', async () => {
            const user = setup();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 10, 2026' }));
            // hover day 15: preview range 10 ~ 15, with day 15 as potential end
            await user.hover(screen.getByRole('button', { name: 'August 15, 2026' }));
            expect(screen.getByRole('button', { name: 'August 10, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-start');
            expect(screen.getByRole('button', { name: 'August 15, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-end');
            expect(screen.getByRole('button', { name: 'August 12, 2026' })).toHaveClass('mk-island-date-picker-day-cell-in-range');
        });

        it('reverse hover preview: highlights in reverse and resets potential start when hovering earlier than start date', async () => {
            const user = setup();
            render(<DatePicker range defaultValue={['2026-08-10', '2026-08-12']} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August 15, 2026' }));
            // hover day 10 (earlier than start date): reverse preview 10 ~ 15, day 10 becomes the new potential start
            await user.hover(screen.getByRole('button', { name: 'August 10, 2026' }));
            expect(screen.getByRole('button', { name: 'August 10, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-start');
            expect(screen.getByRole('button', { name: 'August 15, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-end');
            expect(screen.getByRole('button', { name: 'August 12, 2026' })).toHaveClass('mk-island-date-picker-day-cell-in-range');
            // click day 10: becomes the new start date, panel stays open waiting for end date
            await user.click(screen.getByRole('button', { name: 'August 10, 2026' }));
            expect(screen.getByRole('dialog')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'August 10, 2026' })).toHaveClass('mk-island-date-picker-day-cell-range-start');
            expect(screen.getByRole('button', { name: 'August 12, 2026' })).not.toHaveClass('mk-island-date-picker-day-cell-range-end');
        });

        it('does not circle today in range mode', async () => {
            const user = setup();
            const today = new Date();
            const fmt = (d: Date) =>
                `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
            render(
                <DatePicker
                    range
                    defaultValue={[
                        fmt(today),
                        fmt(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2)),
                    ]}
                />
            );
            await user.click(screen.getByRole('combobox'));
            const todayCell = screen.getAllByRole('button', {
                name: MESSAGES.fullDate(today.getFullYear(), today.getMonth(), today.getDate()),
            })[0];
            expect(todayCell).not.toHaveClass('mk-island-date-picker-day-cell-today');
        });
    });

    describe('month picker mode', () => {
        it.each(['month grid', 'keyboard', 'Today'])('%s allows selecting a month whose first day is disabled but still has available dates', async (entry) => {
            vi.useFakeTimers({ toFake: ['Date'] });
            try {
                vi.setSystemTime(new Date('2026-02-08T12:00:00'));
                const user = setup();
                const onChange = vi.fn();
                render(
                    <DatePicker
                        picker="month"
                        defaultValue="2026-01"
                        disabledDate={(d) => d.getDate() === 1 || d.getDate() === 8}
                        onChange={onChange}
                    />
                );
                await user.click(screen.getByRole('combobox'));
                if (entry === 'month grid') await user.click(screen.getByRole('button', { name: 'February' }));
                else if (entry === 'Today') await user.click(screen.getByRole('button', { name: 'Today' }));
                else await user.keyboard('{ArrowRight}{Enter}');
                await user.click(screen.getByRole('button', { name: 'OK' }));
                expect(onChange).toHaveBeenCalledWith('2026-02');
            } finally {
                vi.useRealTimers();
            }
        });

        it('disables month button when entire month is disabled and rechecks pending month before confirming', async () => {
            const user = setup();
            const onChange = vi.fn();
            const view = (allDisabled: boolean) => (
                <DatePicker
                    picker="month"
                    defaultValue="2024-01"
                    onChange={onChange}
                    disabledDate={(date) => allDisabled || date.getDate() !== 29 || date.getMonth() !== 1}
                />
            );
            const { rerender } = render(view(false));
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('button', { name: 'March' })).toBeDisabled();
            await user.click(screen.getByRole('button', { name: 'February' }));
            expect(screen.getByRole('combobox')).toHaveTextContent('2024-02');
            rerender(view(true));
            expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).not.toHaveBeenCalled();
        });

        it('shows month grid directly after opening', async () => {
            const user = setup();
            render(<DatePicker picker="month" />);
            await user.click(screen.getByRole('combobox'));
            expect(screen.getByRole('button', { name: 'August' })).toBeInTheDocument();
            // day grid is not rendered
            expect(screen.queryByRole('button', { name: /August 15, 2026/ })).not.toBeInTheDocument();
        });

        it('submits YYYY-MM after clicking a month and confirming', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<DatePicker picker="month" onChange={onChange} />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'August' }));
            // trigger displays pending month in real time
            expect(screen.getByText(`${new Date().getFullYear()}-08`)).toBeInTheDocument();
            await user.click(screen.getByRole('button', { name: 'OK' }));
            expect(onChange).toHaveBeenCalledWith(`${new Date().getFullYear()}-08`);
            await expectPanelClosed();
        });

        it('displays controlled month value', () => {
            render(<DatePicker picker="month" value="2026-08" />);
            expect(screen.getByText('2026-08')).toBeInTheDocument();
        });

        it('falls back to placeholder text for invalid month value', () => {
            render(<DatePicker picker="month" value="2026-13" />);
            expect(screen.getByText('Select a date')).toBeInTheDocument();
        });

        it('switches year and returns to month grid in month mode', async () => {
            const user = setup();
            render(<DatePicker picker="month" />);
            await user.click(screen.getByRole('combobox'));
            // click year label to enter year selection, return to month grid after selecting 2028
            await user.click(screen.getByRole('button', { name: String(new Date().getFullYear()) }));
            await user.click(screen.getByRole('button', { name: '2028' }));
            expect(screen.getByRole('button', { name: '2028' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'August' })).toBeInTheDocument();
        });

        it('highlights the selected cell after clicking a month', async () => {
            const user = setup();
            render(<DatePicker picker="month" />);
            await user.click(screen.getByRole('combobox'));
            await user.click(screen.getByRole('button', { name: 'September' }));
            expect(screen.getByRole('button', { name: 'September' })).toHaveClass('mk-island-date-picker-month-cell-selected');
        });
    });
});
