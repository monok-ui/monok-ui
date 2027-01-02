import { MESSAGES } from '@monok-ui/cozy-island/react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { Calendar } from '@monok-ui/cozy-island/react/calendar';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

const cell = (date: string) => document.querySelector(`[data-date="${date}"]`) as HTMLElement;

/** runs a real pointer drag with userEvent: press down -> move across intermediate cells -> release at end */
const drag = async (user: ReturnType<typeof setup>, from: string, to: string) => {
    const dates = [...document.querySelectorAll('[data-date]')].map((node) => (node as HTMLElement).dataset.date!);
    const fromIndex = dates.indexOf(from);
    const toIndex = dates.indexOf(to);
    const step = fromIndex <= toIndex ? 1 : -1;
    const path: string[] = [];
    for (let i = fromIndex; i !== toIndex + step; i += step) path.push(dates[i]!);

    await user.pointer([
        { target: cell(path[0]!), keys: '[MouseLeft>]' },
        ...path.slice(1).map((date) => ({ target: cell(date) })),
        { target: cell(path[path.length - 1]!), keys: '[/MouseLeft]' },
    ]);
};

describe('Calendar', () => {
    describe('rendering', () => {
        it('renders current month panel: year-month label + weekday header + 42 date cells', () => {
            render(<Calendar panelValue="2026-08-10" />);
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();
            expect(screen.getByRole('grid')).toBeInTheDocument();
            ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach((weekday) => {
                expect(screen.getByRole('columnheader', { name: weekday })).toBeInTheDocument();
            });
            expect(document.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
        });

        it('panel always pads to 6 weeks, leading and trailing with adjacent month dates', () => {
            render(<Calendar panelValue="2026-08" />);
            expect(cell('2026-07-26')).toBeInTheDocument();
            expect(cell('2026-09-05')).toBeInTheDocument();
            expect(cell('2026-07-26').textContent).toContain('26');
        });

        it('selects today by default and positions panel on the selected date', () => {
            const today = dayjs();
            render(<Calendar />);
            expect(screen.getByText(MESSAGES.monthAndYear(today.year(), today.month()))).toBeInTheDocument();
            expect(cell(today.format('YYYY-MM-DD'))).toHaveAttribute('aria-selected', 'true');
        });

        it('uncontrolled defaultValue selects the specified date', () => {
            render(<Calendar defaultValue="2026-08-10" panelValue="2026-08" />);
            expect(cell('2026-08-10')).toHaveAttribute('aria-selected', 'true');
            expect(cell('2026-08-11')).not.toHaveAttribute('aria-selected');
        });

        it('controlled value drives selected state', () => {
            const { rerender } = render(<Calendar value="2026-08-10" panelValue="2026-08" />);
            expect(cell('2026-08-10')).toHaveAttribute('aria-selected', 'true');
            rerender(<Calendar value="2026-08-20" panelValue="2026-08" />);
            expect(cell('2026-08-20')).toHaveAttribute('aria-selected', 'true');
            expect(cell('2026-08-10')).not.toHaveAttribute('aria-selected');
        });

        it('panel derives scale factor from its own width and positions event bars accordingly', () => {
            // 7/26 is the first cell in the view: top = header + 0 * cell + date number band
            const { container } = render(
                <Calendar panelValue="2026-08" width={750} events={[{ title: 'Standup', start: '2026-07-26' }]} />
            );
            const root = container.firstElementChild as HTMLElement;
            // 750 is the baseline width, factor is 1; top = header 32 + week index 0 + number band 38 + half row 11
            expect(root.style.getPropertyValue('--mk-island-calendar-scale')).toBe('1');
            expect(
                (container.querySelector('[data-color]') as HTMLElement).style.getPropertyValue(
                    '--mk-island-calendar-bar-top'
                )
            ).toBe('85px');
        });

        it('scale factor grows linearly with width and is clamped to min/max bounds', () => {
            const { container, rerender } = render(<Calendar panelValue="2026-08" width={1125} />);
            const root = container.firstElementChild as HTMLElement;
            expect(root.style.getPropertyValue('--mk-island-calendar-scale')).toBe('1.5');

            rerender(<Calendar panelValue="2026-08" width={320} />);
            expect(root.style.getPropertyValue('--mk-island-calendar-scale')).toBe('0.6');

            rerender(<Calendar panelValue="2026-08" width={4000} />);
            expect(root.style.getPropertyValue('--mk-island-calendar-scale')).toBe('2');
        });

        it('the 2nd event in the same week stays within the cell and does not overlap the next week', () => {
            // regression: date number band + 2 event rows must fit in the cell (38 + 22 * 2 = 82 <= 104),
            // otherwise the 2nd event row covers the date numbers of the next week
            render(
                <Calendar
                    panelValue="2026-08"
                    width={750}
                    events={[
                        { title: 'A', start: '2026-08-03' },
                        { title: 'B', start: '2026-08-03' },
                    ]}
                />
            );
            const tops = [...document.querySelectorAll('[data-color]')].map((bar) =>
                Number.parseFloat((bar as HTMLElement).style.getPropertyValue('--mk-island-calendar-bar-top'))
            );
            // 8/3 falls in week 2 of the view: top = header 32 + 1 * 104 + number band 38 + (row index + 0.5) * 22
            expect(tops).toEqual([189, 211]);
            // bottom of the last bar (top + half row + half bar height) remains within cell height 104
            const lastRowBottom = 32 + 1 * 104 + 38 + 1.5 * 22 + 17 / 2;
            expect(lastRowBottom).toBeLessThan(32 + 2 * 104);
        });

        it('width sets panel width without overriding caller style.width', () => {
            const { container, rerender } = render(<Calendar panelValue="2026-08" width={900} />);
            expect(container.firstElementChild).toHaveStyle({ width: '900px' });

            rerender(<Calendar panelValue="2026-08" width={900} style={{ width: 600 }} />);
            expect(container.firstElementChild).toHaveStyle({ width: '600px' });
        });

        it('header is always visible: year-month label, year/month arrows, and Today button are present', () => {
            render(<Calendar panelValue="2026-08" />);
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();
            expect(screen.getByLabelText('Previous year')).toBeInTheDocument();
            expect(screen.getByLabelText('Previous month')).toBeInTheDocument();
            expect(screen.getByLabelText('Next month')).toBeInTheDocument();
            expect(screen.getByLabelText('Next year')).toBeInTheDocument();
            expect(screen.getByText('Today')).toBeInTheDocument();
        });
    });

    describe('events', () => {
        it('same-day events render above their corresponding cell', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[
                        { title: 'Standup', start: '2026-08-10' },
                        { title: 'Review', start: '2026-08-10' },
                    ]}
                />
            );
            expect(screen.getByText('Standup')).toBeInTheDocument();
            expect(screen.getByText('Review')).toBeInTheDocument();
            expect(cell('2026-08-10')).toHaveAttribute('aria-label', '10, 2026-08-10, 2 events: Standup, Review');
        });

        it('multi-day events render as a continuous bar spanning multiple columns', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[{ title: 'Island trip', start: '2026-08-12', end: '2026-08-18', color: 'amber' }]}
                />
            );
            // starting from 8/12 (Wed), spans to Saturday of that week, 4 cells total
            const bar = screen.getAllByText('Island trip')[0];
            expect(bar).toHaveAttribute('data-color', 'amber');
            expect(bar).toHaveAttribute('data-span', 'true');
            // 8/12 (Wed) is in column 4 and spans 4 columns
            expect(bar!.style.getPropertyValue('--mk-island-calendar-bar-left')).toBe('calc((100% / 7) * 3 + 5px)');
            expect(bar!.style.getPropertyValue('--mk-island-calendar-bar-width')).toBe('calc((100% / 7) * 4 - 10px)');
        });

        it('multi-day bars split across weeks and cap each segment', () => {
            render(
                <Calendar panelValue="2026-08" events={[{ title: 'Long holiday', start: '2026-08-05', end: '2026-08-18' }]} />
            );
            const bars = Array.from(document.querySelectorAll('[data-span="true"]')) as HTMLElement[];
            // 8/5 (Wed)-8/8 end segment, 8/9-8/15 full week, 8/16-8/18 continuation
            expect(bars).toHaveLength(3);
            expect(bars[0]).toHaveAttribute('data-end', 'true');
            expect(bars[0]!.style.getPropertyValue('--mk-island-calendar-bar-width')).toBe('calc((100% / 7) * 4 - 10px)');
            expect(bars[1]).toHaveAttribute('data-start', 'true');
            expect(bars[1]).toHaveAttribute('data-end', 'true');
            expect(bars[1]!.style.getPropertyValue('--mk-island-calendar-bar-left')).toBe('calc((100% / 7) * 0 + 5px)');
            expect(bars[1]!.style.getPropertyValue('--mk-island-calendar-bar-width')).toBe('calc((100% / 7) * 7 - 10px)');
            expect(bars[2]).toHaveAttribute('data-start', 'true');
            expect(bars[2]!.style.getPropertyValue('--mk-island-calendar-bar-width')).toBe('calc((100% / 7) * 3 - 10px)');
        });

        it('full-week events span Sunday through Saturday with no seam on either side', () => {
            render(
                <Calendar panelValue="2026-08" events={[{ title: 'Whole week', start: '2026-08-09', end: '2026-08-15' }]} />
            );
            const bar = screen.getByText('Whole week');
            expect(bar.style.getPropertyValue('--mk-island-calendar-bar-width')).toBe('calc((100% / 7) * 7 - 10px)');
            expect(bar).toHaveAttribute('data-start', 'true');
            expect(bar).toHaveAttribute('data-end', 'true');
        });

        it('collapses into +N when a single day has more than 2 events', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[
                        { title: 'A', start: '2026-08-13' },
                        { title: 'B', start: '2026-08-13' },
                        { title: 'C', start: '2026-08-13' },
                        { title: 'D', start: '2026-08-13' },
                    ]}
                />
            );
            expect(cell('2026-08-13').textContent).toContain('+2');
            expect(cell('2026-08-13')).toHaveAttribute('aria-label', '13, 2026-08-13, 4 events: A, B, C, D');
        });

        it('events with showTime display their start time', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[{ title: 'Standup', start: '2026-08-10 09:30', showTime: true }]}
                />
            );
            expect(screen.getByText('09:30')).toBeInTheDocument();
            expect(screen.getByText('Standup')).toBeInTheDocument();
        });

        it('displays only title when showTime is false', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    showEventTime={false}
                    events={[{ title: 'Standup', start: '2026-08-10 09:30', showTime: true }]}
                />
            );
            expect(screen.queryByText('09:30')).not.toBeInTheDocument();
            expect(screen.getByText('Standup')).toBeInTheDocument();
        });

        it('multi-week events show time only on the first segment and keep only title on continuation segments', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[{ title: 'Trip', start: '2026-08-05 08:00', end: '2026-08-18', showTime: true }]}
                />
            );
            const bars = Array.from(document.querySelectorAll('[data-span="true"]')).filter((node) =>
                node.classList.contains('mk-island-calendar-event')
            ) as HTMLElement[];
            expect(bars).toHaveLength(3);
            // out of three segments, only the first includes time; continuation segments keep only title
            const times = bars.flatMap((bar) =>
                Array.from(bar.querySelectorAll('span')).filter((span) => /^\d{2}:\d{2}$/.test(span.textContent ?? ''))
            );
            expect(times).toHaveLength(1);
            expect(times[0]!.textContent).toBe('08:00');
            expect(bars[0]!.textContent).toBe('08:00Trip');
            expect(bars[1]!.textContent).toBe('Trip');
            expect(bars[2]!.textContent).toBe('Trip');
        });

        it('multi-day events do not collapse an entire row of same-week dates', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[
                        { title: 'Trip', start: '2026-08-12', end: '2026-08-18' },
                        { title: 'Standup', start: '2026-08-13' },
                    ]}
                />
            );
            // team building takes row 0, so morning standup lands on row 1 instead of collapsing
            expect(screen.getByText('Standup')).toBeInTheDocument();
            expect(cell('2026-08-13').textContent).not.toContain('+');
        });
        it('extracts text from JSX titles in aria-label instead of showing [object Object]', () => {
            render(<Calendar panelValue="2026-08" events={[{ title: <b>Weekly</b>, start: '2026-08-10' }]} />);
            expect(cell('2026-08-10')).toHaveAttribute('aria-label', '10, 2026-08-10, 1 event: Weekly');
        });

        it('preserves numeric titles in aria-label (does not drop 0 as empty)', () => {
            render(<Calendar panelValue="2026-08" events={[{ title: 0, start: '2026-08-10' }]} />);
            expect(cell('2026-08-10')).toHaveAttribute('aria-label', '10, 2026-08-10, 1 event: 0');
        });

        it('deduplicates identical titles in aria-label and appends etc. so count stays aligned', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[
                        { title: 'Weekly', start: '2026-08-10' },
                        { title: 'Weekly', start: '2026-08-10' },
                    ]}
                />
            );
            expect(cell('2026-08-10')).toHaveAttribute('aria-label', '10, 2026-08-10, 2 events: Weekly and more');
        });

        it('event bars reuse existing DOM when a new event is prepended', () => {
            const keep = { title: 'KEEP', start: '2026-08-20' };
            const { rerender } = render(<Calendar panelValue="2026-08" events={[keep]} />);
            const before = [...document.querySelectorAll(`.mk-island-calendar-events-layer > div`)];
            rerender(<Calendar panelValue="2026-08" events={[{ title: 'NEW', start: '2026-08-02' }, keep]} />);
            const after = [...document.querySelectorAll(`.mk-island-calendar-events-layer > div`)];
            expect(after).toHaveLength(2);
            // otherwise prepending an event would drop all transitions
            expect(after.filter((node) => before.includes(node))).toHaveLength(1);
        });
    });

    describe('interaction', () => {
        it('clicking a date triggers onChange (uncontrolled updates selected state internally)', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(<Calendar panelValue="2026-08" onChange={onChange} />);
            await user.click(cell('2026-08-10'));
            expect(onChange).toHaveBeenCalledWith('2026-08-10');
            expect(cell('2026-08-10')).toHaveAttribute('aria-selected', 'true');
        });

        it('controlled mode relies on parent writing value back', async () => {
            const user = setup();
            const onChange = vi.fn();
            render(
                <ControlledHost<string, string> initial="2026-08-10" onChange={onChange}>
                    {({ value, onChange: setValue }) => (
                        <Calendar value={value} panelValue="2026-08" onChange={setValue} />
                    )}
                </ControlledHost>
            );
            await user.click(cell('2026-08-20'));
            expect(onChange).toHaveBeenCalledWith('2026-08-20');
            expect(cell('2026-08-20')).toHaveAttribute('aria-selected', 'true');
        });

        it('clicking Today selects today and jumps to its month (uncontrolled panel)', async () => {
            const user = setup();
            const onChange = vi.fn();
            const today = dayjs();
            render(<Calendar defaultPanelValue="2020-01" onChange={onChange} />);
            await user.click(screen.getByText('Today'));
            expect(onChange).toHaveBeenCalledWith(today.format('YYYY-MM-DD'));
            expect(screen.getByText(MESSAGES.monthAndYear(today.year(), today.month()))).toBeInTheDocument();
            expect(cell(today.format('YYYY-MM-DD'))).toHaveAttribute('aria-selected', 'true');
        });

        it('uncontrolled panel changes months on its own (prev/next month and prev/next year)', async () => {
            // regression: goToMonth only wrote internal state in the controlled branch, leaving arrows unresponsive when panelValue was omitted
            const user = setup();
            render(<Calendar defaultPanelValue="2026-08" defaultValue="2026-08-10" />);

            await user.click(screen.getByLabelText('Next month'));
            expect(screen.getByText('Sep 2026')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Next year'));
            expect(screen.getByText('Sep 2027')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Previous month'));
            expect(screen.getByText('Aug 2027')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Previous year'));
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();
        });

        it('in controlled panel mode, Today only updates value and parent decides the panel month', async () => {
            const user = setup();
            const onPanelChange = vi.fn();
            render(<Calendar panelValue="2020-01" onPanelChange={onPanelChange} />);
            await user.click(screen.getByText('Today'));
            expect(onPanelChange).toHaveBeenCalledWith(dayjs().format('YYYY-MM'));
            // controlled panel is not overwritten by internal state
            expect(screen.getByText('Jan 2020')).toBeInTheDocument();
        });

        it('clicking prev/next month and year switches panel and invokes onPanelChange', async () => {
            const user = setup();
            const onPanelChange = vi.fn();
            render(
                <ControlledHost<string, string> initial="2026-08" onChange={onPanelChange}>
                    {({ value, onChange: setValue }) => <Calendar panelValue={value} onPanelChange={setValue} />}
                </ControlledHost>
            );

            await user.click(screen.getByLabelText('Next month'));
            expect(onPanelChange).toHaveBeenLastCalledWith('2026-09');
            expect(screen.getByText('Sep 2026')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Previous month'));
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Next year'));
            expect(onPanelChange).toHaveBeenLastCalledWith('2027-08');
            expect(screen.getByText('Aug 2027')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Previous year'));
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();
        });

        it('in controlled panel mode, clicking an adjacent-month date requests switching the panel month', async () => {
            const user = setup();
            const onPanelChange = vi.fn();
            render(<Calendar panelValue="2026-08" onPanelChange={onPanelChange} />);
            // trailing cells of the August view belong to September
            await user.click(cell('2026-09-01'));
            expect(onPanelChange).toHaveBeenCalledWith('2026-09');
        });
    });

    describe('keyboard', () => {
        it('when controlled value is outside the panel month, cursor is clamped to the grid and stays reachable by Tab', () => {
            render(<Calendar value="2026-05-10" defaultPanelValue="2026-03" />);
            const focusable = document.querySelectorAll('[data-date][tabindex="0"]');
            expect(focusable).toHaveLength(1);
            // cursor is clamped to the last cell of the March grid (March 1 is Sunday, grid ends April 11)
            expect(focusable[0]).toBe(cell('2026-04-11'));
        });

        it('when defaultPanelValue is omitted, controlled value directly determines the panel month', () => {
            render(<Calendar value="2026-12-31" />);
            expect(screen.getByText('Dec 2026')).toBeInTheDocument();
            expect(cell('2026-12-31')).toHaveAttribute('tabindex', '0');
        });

        it('when controlled value moves outside the grid, cursor stays clamped inside and reachable by Tab', () => {
            const { rerender } = render(<Calendar value="2026-10-15" panelValue="2026-10" />);
            expect(cell('2026-10-15')).toHaveAttribute('tabindex', '0');
            rerender(<Calendar value="2026-12-31" panelValue="2026-10" />);
            expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
            // October grid is 09-27 ~ 11-07, cursor clamps to the last cell
            expect(cell('2026-11-07')).toHaveAttribute('tabindex', '0');
        });

        it('when controlled panel does not update, arrow keys past the boundary do not leave the grid without a Tab stop', async () => {
            const user = setup();
            render(<Calendar panelValue="2026-10" value="2026-10-28" aria-label="c" onPanelChange={vi.fn()} />);
            cell('2026-10-28').focus();
            for (let i = 0; i < 12; i++) await user.keyboard('{ArrowRight}');
            expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
        });

        it('caller-supplied onPointerUp does not override internal drag cleanup', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            const onPointerUp = vi.fn();
            render(
                <Calendar
                    panelValue="2026-08"
                    draggableEvents
                    onEventCreate={onEventCreate}
                    onPointerUp={onPointerUp}
                />
            );
            await drag(user, '2026-08-10', '2026-08-12');
            expect(onEventCreate).toHaveBeenCalledWith('2026-08-10', '2026-08-12');
            expect(onPointerUp).toHaveBeenCalled();
        });

        it('when controlled value is outside the grid, selected state and cursor clamp to the same cell so focus and selection stay aligned', () => {
            render(<Calendar panelValue="2026-10" value="2026-12-31" aria-label="c" onPanelChange={vi.fn()} />);
            const selected = document.querySelectorAll('[aria-selected="true"]');
            expect(selected).toHaveLength(1);
            expect(selected[0]).toBe(document.querySelector('[data-date][tabindex="0"]'));
            expect(selected[0]).toBe(cell('2026-11-07'));
        });

        it('in uncontrolled panel mode, clicking a filler cell from an adjacent month moves the panel, selection, and cursor to that cell', async () => {
            const user = setup();
            render(<Calendar defaultPanelValue="2026-08-01" />);
            await user.click(cell('2026-07-28'));
            expect(screen.getByText('Jul 2026')).toBeInTheDocument();
            expect(cell('2026-07-28')).toHaveAttribute('aria-selected', 'true');
            expect(cell('2026-07-28')).toHaveAttribute('tabindex', '0');
        });

        it('only one date cell is reachable via Tab (roving tabindex)', () => {
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-10" />);
            expect(document.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
            expect(cell('2026-08-10')).toHaveAttribute('tabindex', '0');
        });

        it('arrow keys move the cursor and sync focusable selection state', async () => {
            const user = setup();
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-10" />);
            cell('2026-08-10').focus();

            await user.keyboard('{ArrowRight}');
            expect(cell('2026-08-11')).toHaveAttribute('tabindex', '0');
            await user.keyboard('{ArrowDown}');
            expect(cell('2026-08-18')).toHaveAttribute('tabindex', '0');
            await user.keyboard('{ArrowUp}');
            expect(cell('2026-08-11')).toHaveAttribute('tabindex', '0');
            await user.keyboard('{ArrowLeft}');
            expect(cell('2026-08-10')).toHaveAttribute('tabindex', '0');
        });

        it('DOM focus follows arrow keys so Enter selects the newly focused date', async () => {
            // regression: previously only tabIndex changed without moving focus, so the second Enter landed on the old cell
            const user = setup();
            const onChange = vi.fn();
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-10" onChange={onChange} />);
            cell('2026-08-10').focus();

            await user.keyboard('{ArrowRight}');
            expect(document.activeElement).toBe(cell('2026-08-11'));

            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenLastCalledWith('2026-08-11');

            await user.keyboard('{ArrowDown}');
            expect(document.activeElement).toBe(cell('2026-08-18'));
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenLastCalledWith('2026-08-18');
        });

        it('Enter / Space selects the cursor date and fires onChange only once per keypress', async () => {
            // regression: cell and container keydown handlers previously each triggered a selection
            const user = setup();
            const onChange = vi.fn();
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-10" onChange={onChange} />);
            cell('2026-08-10').focus();

            await user.keyboard('{ArrowRight}');
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenLastCalledWith('2026-08-11');

            await user.keyboard('{ArrowRight}');
            await user.keyboard(' ');
            expect(onChange).toHaveBeenCalledTimes(2);
            expect(onChange).toHaveBeenLastCalledWith('2026-08-12');
        });

        it('moving cursor within the same month does not switch panels', async () => {
            // regression: previously compared cell index, causing nearly every arrow key to trigger onPanelChange
            const user = setup();
            const onPanelChange = vi.fn();
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-10" onPanelChange={onPanelChange} />);
            cell('2026-08-10').focus();

            await user.keyboard('{ArrowRight}');
            await user.keyboard('{ArrowDown}');
            await user.keyboard('{ArrowLeft}');
            expect(onPanelChange).not.toHaveBeenCalled();
        });

        it('panel switches months when cursor moves into another month', async () => {
            const user = setup();
            const onPanelChange = vi.fn();
            render(<Calendar panelValue="2026-08" defaultValue="2026-08-31" onPanelChange={onPanelChange} />);
            cell('2026-08-31').focus();

            await user.keyboard('{ArrowRight}');
            expect(onPanelChange).toHaveBeenCalledWith('2026-09');
        });

        it('PageUp / PageDown switches months', async () => {
            const user = setup();
            const onPanelChange = vi.fn();
            render(
                <ControlledHost<string, string> initial="2026-08" onChange={onPanelChange}>
                    {({ value, onChange: setValue }) => <Calendar panelValue={value} onPanelChange={setValue} />}
                </ControlledHost>
            );
            cell('2026-08-10').focus();

            await user.keyboard('{PageDown}');
            expect(screen.getByText('Sep 2026')).toBeInTheDocument();
            await user.keyboard('{PageUp}');
            expect(screen.getByText('Aug 2026')).toBeInTheDocument();
            expect(onPanelChange).toHaveBeenLastCalledWith('2026-08');
        });
    });

    describe('drag to create', () => {
        it('drag is disabled by default: pressing and dragging across cells does not create an event', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            render(<Calendar panelValue="2026-08" onEventCreate={onEventCreate} />);
            await drag(user, '2026-08-10', '2026-08-13');
            expect(onEventCreate).not.toHaveBeenCalled();
        });

        it('when draggableEvents is enabled, dragging across cells invokes callback with start and end dates', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            render(<Calendar panelValue="2026-08" draggableEvents onEventCreate={onEventCreate} />);
            await drag(user, '2026-08-10', '2026-08-12');
            expect(onEventCreate).toHaveBeenCalledWith('2026-08-10', '2026-08-12');
        });

        it('reverse drag outputs start and end dates in chronological order', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            render(<Calendar panelValue="2026-08" draggableEvents onEventCreate={onEventCreate} />);
            await drag(user, '2026-08-14', '2026-08-11');
            expect(onEventCreate).toHaveBeenCalledWith('2026-08-11', '2026-08-14');
        });

        it('drag preview renders as a dashed event bar', async () => {
            const user = setup();
            render(<Calendar panelValue="2026-08" draggableEvents />);
            await user.pointer([{ target: cell('2026-08-10'), keys: '[MouseLeft>]' }, { target: cell('2026-08-12') }]);
            expect(document.querySelector('[data-preview="true"]')).toBeInTheDocument();
        });

        it('a single click does not create an event and only changes selection', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            const onChange = vi.fn();
            render(<Calendar panelValue="2026-08" draggableEvents onEventCreate={onEventCreate} onChange={onChange} />);
            await user.click(cell('2026-08-10'));
            expect(onEventCreate).not.toHaveBeenCalled();
            expect(onChange).toHaveBeenCalledWith('2026-08-10');
        });

        it('right-click drag does not enter drag state or create an event', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            render(<Calendar panelValue="2026-08" draggableEvents onEventCreate={onEventCreate} />);
            await user.pointer([
                { target: cell('2026-08-10'), keys: '[MouseRight>]' },
                { target: cell('2026-08-12') },
                { target: cell('2026-08-12'), keys: '[/MouseRight]' },
            ]);
            expect(document.querySelector('[data-preview="true"]')).not.toBeInTheDocument();
            expect(onEventCreate).not.toHaveBeenCalled();
        });

        it('releasing on the month header still creates an event (header is inside the panel)', async () => {
            const user = setup();
            const onEventCreate = vi.fn();
            const { container } = render(
                <Calendar panelValue="2026-08" draggableEvents onEventCreate={onEventCreate} />
            );
            const header = container.querySelector('[class*="header"]') as HTMLElement;
            await user.pointer([
                { target: cell('2026-08-10'), keys: '[MouseLeft>]' },
                { target: cell('2026-08-12') },
                { target: header },
                { target: header, keys: '[/MouseLeft]' },
            ]);
            expect(onEventCreate).toHaveBeenCalledWith('2026-08-10', '2026-08-12');
        });

        it('drag preview bar does not produce a +N badge when it cannot claim a row', async () => {
            const user = setup();
            const week = [
                { title: 'E1', start: '2026-08-10', end: '2026-08-16' },
                { title: 'E2', start: '2026-08-10', end: '2026-08-16' },
            ];
            const { container } = render(<Calendar panelValue="2026-08" draggableEvents events={week} />);
            expect(cell('2026-08-12').querySelector(`.mk-island-calendar-more`)).not.toBeInTheDocument();
            const body = container.querySelector('[class*="body"]') as HTMLElement;
            await user.pointer([
                { target: cell('2026-08-12'), keys: '[MouseLeft>]' },
                { target: cell('2026-08-13') },
                { target: body },
            ]);
            // the preview bar has no free row left this week, so it cannot split into a segment, testing that +N is not polluted
            expect(cell('2026-08-12').querySelector(`.mk-island-calendar-more`)).not.toBeInTheDocument();
            expect(cell('2026-08-13').querySelector(`.mk-island-calendar-more`)).not.toBeInTheDocument();
        });

        it('events outside the view are not rendered and do not count toward +N or cell tooltip', () => {
            render(
                <Calendar
                    panelValue="2026-08"
                    events={[
                        { title: 'Last quarter', start: '2026-05-04', end: '2026-05-06' },
                        { title: 'Next quarter', start: '2026-11-02' },
                        { title: 'All month', start: '2026-07-01', end: '2026-09-30' },
                    ]}
                />
            );
            expect(screen.queryByText('Last quarter')).not.toBeInTheDocument();
            expect(screen.queryByText('Next quarter')).not.toBeInTheDocument();
            // event spanning the entire month is visible in the view, and the first cell tooltip counts only it
            expect(screen.getAllByText('All month')).toHaveLength(6);
            expect(cell('2026-07-26')).toHaveAttribute('aria-label', '26, 2026-07-26, 1 event: All month');
            expect(cell('2026-07-26').textContent).not.toContain('+');
        });

        it('invalid start falls back to today without crashing (not rendered if today is outside the August view)', () => {
            render(<Calendar panelValue="2026-08" events={[{ title: 'Bad data', start: 'not-a-date' }]} />);
            expect(screen.getByRole('grid')).toBeInTheDocument();
            expect(screen.queryByText('Bad data')).not.toBeInTheDocument();
        });
    });
});
