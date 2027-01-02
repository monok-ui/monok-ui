import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Countdown } from '@monok-ui/cozy-island/react/countdown';
import { resolveShake } from '../../../../styles/cozy-island/dist/react/internal/countdown-motion.js';

describe('Countdown', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-08-19T00:00:00Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('renders remaining time in the specified format', () => {
        render(<Countdown value={Date.now() + 65_000} format="HH:mm:ss" />);
        // DOM visibility assertions do not work on rolling digit strips; screen reader text holds the full formatted value
        expect(screen.getByText('00:01:05')).toBeInTheDocument();
    });

    it('updates every second and triggers callback on reaching zero', () => {
        const onChange = vi.fn();
        const onFinish = vi.fn();
        render(<Countdown value={Date.now() + 2_000} onChange={onChange} onFinish={onFinish} />);

        act(() => vi.advanceTimersByTime(1_000));
        expect(screen.getByText('00:00:01')).toBeInTheDocument();
        act(() => vi.advanceTimersByTime(1_000));
        expect(screen.getByText('00:00:00')).toBeInTheDocument();
        expect(onChange).toHaveBeenLastCalledWith(0);
        expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('supports Date, day format, and prefix', () => {
        render(
            <Countdown
                value={new Date(Date.now() + (24 * 60 * 60 + 2 * 60 * 60 + 3 * 60 + 4) * 1_000)}
                format="DD / HH:mm:ss"
                prefix="Ends in"
            />
        );
        expect(screen.getByText('Ends in')).toBeInTheDocument();
        expect(screen.getByText('01 / 02:03:04')).toBeInTheDocument();
    });

    it('expired time stably displays zero and completes only once', () => {
        const onFinish = vi.fn();
        const { rerender } = render(<Countdown value={Date.now() - 1_000} onFinish={onFinish} />);
        expect(screen.getByText('00:00:00')).toBeInTheDocument();
        expect(onFinish).toHaveBeenCalledTimes(1);
        rerender(<Countdown value={Date.now() - 1_000} onFinish={() => onFinish()} />);
        act(() => vi.advanceTimersByTime(2_000));
        expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('digit strips scroll to the current digit via translateY', () => {
        const { container } = render(<Countdown value={Date.now() + 65_000} format="HH:mm:ss" />);
        const strips = container.querySelectorAll(`.mk-island-countdown-digit-strip`);
        expect(strips.length).toBe(6);
        // '00:01:05' -> initial pos = digit itself (20-face strip, 5% per face)
        const transforms = Array.from(strips).map((s) => (s as HTMLElement).style.transform);
        expect(transforms).toEqual([
            'translateY(-0%)',
            'translateY(-0%)',
            'translateY(-0%)',
            'translateY(-5%)',
            'translateY(-0%)',
            'translateY(-25%)',
        ]);
        // each digit strip contains two cycles of 0-9 for 20 faces total
        expect(strips[0]!.children.length).toBe(20);
    });

    it('scrolls down in one direction when seconds ones digit wraps 0->9', () => {
        // 60s left shows '00:01:00', 1s later '00:00:59': seconds ones digit wraps 0->9
        const { container } = render(<Countdown value={Date.now() + 60_000} format="mm:ss" />);
        act(() => vi.advanceTimersByTime(1_000));
        expect(screen.getByText('00:59')).toBeInTheDocument();
        const strips = container.querySelectorAll(`.mk-island-countdown-digit-strip`);
        // seconds ones digit 9: lands in the next cycle (pos >= 10) instead of reversing back to the first cycle
        const secondsOnes = strips[3] as HTMLElement;
        expect(secondsOnes.style.transform).toBe('translateY(-45%)');
    });

    it('applies size, style, and custom attributes', () => {
        render(
            <Countdown
                value={Date.now() + 1_000}
                size="large"
                variant="island"
                className="custom"
                aria-label="Leaving in"
            />
        );
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-large', 'mk-island-countdown-island', 'custom');
        expect(screen.getByRole('timer')).toHaveAccessibleName('Leaving in');
    });

    it('bordered defaults to false and applies border class when enabled', () => {
        const { rerender } = render(<Countdown value={Date.now() + 1_000} />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-bordered');
        rerender(<Countdown value={Date.now() + 1_000} bordered />);
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-bordered');
    });

    it('shake is off by default and enters final 5s and 3s alerts by displayed seconds when enabled', () => {
        const onFinish = vi.fn();
        const deadline = Date.now() + 5_500;
        const { rerender } = render(<Countdown value={deadline} />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking');
        rerender(<Countdown value={deadline} shake onFinish={onFinish} />);
        // 5.25s still displays 6s and must not trigger the final 5s alert early.
        act(() => vi.advanceTimersByTime(250));
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking');
        act(() => vi.advanceTimersByTime(250));
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking');
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-urgent');
        act(() => vi.advanceTimersByTime(2_000));
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking', 'mk-island-countdown-urgent');
        act(() => vi.advanceTimersByTime(3_000));
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking', 'mk-island-countdown-urgent');
        expect(onFinish).toHaveBeenCalledTimes(1);
        act(() => vi.advanceTimersByTime(1_000));
        expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('shake threshold is configurable independently and color alert remains when shake is off', () => {
        const deadline = Date.now() + 8_000;
        const { rerender } = render(<Countdown value={deadline} shake={8} />);
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking');
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-reminding');
        rerender(<Countdown value={deadline} reminder shake={false} />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking');
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-reminding');
    });

    it('stops immediately when reset above threshold and resumes shaking upon re-entering threshold', () => {
        const { rerender } = render(<Countdown value={Date.now() + 2_000} shake />);
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking', 'mk-island-countdown-urgent');
        rerender(<Countdown value={Date.now() + 7_000} shake />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking', 'mk-island-countdown-urgent');
        act(() => vi.advanceTimersByTime(2_000));
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking');
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-urgent');
    });

    it.each([0, -5, NaN, Infinity])('invalid or non-positive threshold %s does not trigger shake', (shake) => {
        render(<Countdown value={Date.now() + 1_000} shake={shake} />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking');
    });

    it('does not shake when already expired on initial render', () => {
        render(<Countdown value={Date.now() - 1_000} shake />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking', 'mk-island-countdown-urgent');
    });

    it('recreating a Date with the same timestamp does not fire complete callback again', () => {
        const deadline = Date.now() + 1_000;
        const onFinish = vi.fn();
        const { rerender } = render(<Countdown value={new Date(deadline)} onFinish={onFinish} />);
        act(() => vi.advanceTimersByTime(1_000));
        // parent re-renders often create a new Date, but the same timestamp is still the same countdown round.
        rerender(<Countdown value={new Date(deadline)} onFinish={onFinish} />);
        expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('restarting the timer during completion allows the next round to reach zero normally', () => {
        const onFinish = vi.fn();
        const { rerender } = render(<Countdown value={Date.now() + 1_000} onFinish={onFinish} />);
        act(() => vi.advanceTimersByTime(1_000));
        rerender(<Countdown value={Date.now() + 2_000} onFinish={onFinish} />);
        act(() => vi.advanceTimersByTime(2_000));
        expect(screen.getByText('00:00:00')).toBeInTheDocument();
        expect(onFinish).toHaveBeenCalledTimes(2);
    });

    it('custom shake threshold and intensify switch, and resetting above threshold stops shaking', () => {
        const { rerender } = render(
            <Countdown
                value={Date.now() + 2_000}
                shake={{ seconds: 8, urgentSeconds: 0, distance: 4, rotation: 2, duration: 1200 }}
            />
        );
        expect(screen.getByRole('timer')).toHaveClass('mk-island-countdown-shaking');
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-urgent');
        expect(screen.getByRole('timer').style.getPropertyValue('--mk-island-countdown-shake-distance')).toBe('4px');
        rerender(<Countdown value={Date.now() + 20_000} shake={{ seconds: 8 }} />);
        expect(screen.getByRole('timer')).not.toHaveClass('mk-island-countdown-shaking');
    });

    it('invalid config falls back stably and zero amplitude is not overridden by defaults', () => {
        expect(resolveShake({ seconds: -1, distance: 0, rotation: 0, urgentSeconds: 0 })).toMatchObject({
            seconds: 0,
            distance: 0,
            rotation: 0,
            urgentSeconds: 0,
        });
    });
});
