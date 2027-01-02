import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Time } from '@monok-ui/cozy-island/react/time';
import dayjs from 'dayjs';
import de from 'dayjs/locale/de.js';
import fr from 'dayjs/locale/fr.js';

describe('Time', () => {
    it('shows weekdays and months in the component locale while keeping the host global locale', () => {
        const previous = dayjs.locale();
        try {
            dayjs.locale(fr);
            const { rerender } = render(<Time locale="en" />);
            expect(screen.getByText('Monday')).toBeInTheDocument();
            expect(screen.getByText('Jun 8')).toBeInTheDocument();
            rerender(<Time locale={de} />);
            expect(screen.getByText('Montag')).toBeInTheDocument();
            expect(dayjs.locale()).toBe('fr');
        } finally {
            dayjs.locale(previous);
        }
    });

    beforeEach(() => {
        vi.useFakeTimers();
        // local time string (no Z): Monday Jun 8 09:30, asserts consistently in every timezone
        vi.setSystemTime(new Date('2026-06-08T09:30:00'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders current weekday, month-day and HH:MM', () => {
        const { container } = render(<Time />);
        expect(screen.getByText('Monday')).toBeInTheDocument();
        expect(screen.getByText('Jun 8')).toBeInTheDocument();
        // HH and MM are bare text nodes (alongside a colon span), so assert on the clock element as a whole
        expect(container.querySelector(`.mk-island-time-clock`)).toHaveTextContent('09:30');
        expect(screen.getByText(':')).toBeInTheDocument();
    });

    it('shows weekday and month in the language of locale', () => {
        render(<Time locale={de} />);
        expect(screen.getByText('Montag')).toBeInTheDocument();
        expect(screen.getByText('Juni 8')).toBeInTheDocument();
    });

    it('weekdayFormat / dateFormat output according to dayjs tokens', () => {
        render(<Time weekdayFormat="ddd" dateFormat="YYYY/MM/DD" />);
        expect(screen.getByText('Mon')).toBeInTheDocument();
        expect(screen.getByText('2026/06/08')).toBeInTheDocument();
    });

    it('custom dateFormat combined with zh-cn locale', () => {
        render(<Time locale={de} dateFormat="D MMMM YYYY" />);
        expect(screen.getByText('8 Juni 2026')).toBeInTheDocument();
    });

    it('refreshes every second and updates the display after crossing a minute', () => {
        const { container } = render(<Time />);
        act(() => vi.advanceTimersByTime(60_000));
        const clock = container.querySelector(`.mk-island-time-clock`);
        expect(clock).toHaveTextContent('09:31');
        expect(clock).not.toHaveTextContent('09:30');
    });

    it('clears timers on unmount', () => {
        const { unmount } = render(<Time />);
        expect(vi.getTimerCount()).toBe(1);
        unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it('applies className and passes through native attributes', () => {
        render(<Time className="my-time" aria-label="Island time" id="island-clock" />);
        const el = screen.getByRole('timer');
        expect(el).toHaveClass('mk-island-time', 'my-time');
        expect(el).toHaveAccessibleName('Island time');
        expect(el).toHaveAttribute('id', 'island-clock');
    });

    describe('stacked variant', () => {
        it('renders vertical HUD: time / divider / month-day + weekday pill', () => {
            const { container } = render(<Time variant="stacked" />);
            expect(container.querySelector(`.mk-island-time-clock`)).toHaveTextContent('09:30');
            expect(container.querySelector(`.mk-island-time-divider`)).toBeInTheDocument();
            expect(screen.getByText('Jun 8')).toBeInTheDocument();
            expect(screen.getByText('Monday')).toBeInTheDocument();
        });

        it('divider is decorative and hidden from screen readers', () => {
            const { container } = render(<Time variant="stacked" />);
            expect(container.querySelector(`.mk-island-time-divider`)).toHaveAttribute('aria-hidden', 'true');
        });

        it('month-day and weekday are separate items rather than the single date pill of the default variant', () => {
            const { container } = render(<Time variant="stacked" />);
            expect(container.querySelector(`.mk-island-time-stacked-date`)).toBeInTheDocument();
            expect(container.querySelector(`.mk-island-time-stacked-month-day`)).toHaveTextContent('Jun 8');
            expect(container.querySelector(`.mk-island-time-stacked-weekday`)).toHaveTextContent('Monday');
            expect(container.querySelector(`.mk-island-time-date`)).toBeNull();
        });

        it('format tokens and locale apply to the stacked variant too', () => {
            render(<Time variant="stacked" locale={de} weekdayFormat="ddd" dateFormat="YYYY/MM/DD" />);
            expect(screen.getByText('2026/06/08')).toBeInTheDocument();
            expect(screen.getByText('Mo.')).toBeInTheDocument();
        });

        it('default variant has no divider', () => {
            const { container } = render(<Time />);
            expect(container.querySelector(`.mk-island-time-stacked`)).toBeNull();
            expect(container.querySelector(`.mk-island-time-divider`)).toBeNull();
        });

        it('keeps role=timer and aria-live=off and still merges className', () => {
            render(<Time variant="stacked" className="my-game-time" />);
            const el = screen.getByRole('timer');
            expect(el).toHaveClass('mk-island-time', 'mk-island-time-stacked', 'my-game-time');
            expect(el).toHaveAttribute('aria-live', 'off');
        });
    });
});
