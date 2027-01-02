import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CountUp } from '@monok-ui/cozy-island/react/count-up';
import type { CountUpEasing, CountUpEasingName, CountUpRenderState } from '@monok-ui/cozy-island/react/count-up';

describe('CountUp', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    /** advances fake timers (both rAF and setTimeout are driven by it) */
    const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

    const numberText = (container: HTMLElement) => container.querySelector(`.mk-island-count-up-number`)?.textContent;
    const readableText = (container: HTMLElement) => container.querySelector(`.mk-island-count-up-sr-only`)?.textContent;

    it('displays start value before counting begins and announces it to screen readers', () => {
        const { container } = render(<CountUp end={1320} start={100} />);
        expect(screen.getByRole('status')).toBeInTheDocument();
        expect(numberText(container)).toBe('100');
        expect(readableText(container)).toBe('100');
    });

    it('counts from start to end over duration without interrupting screen readers while counting', () => {
        const { container } = render(<CountUp isCounting end={1000} duration={1} />);
        expect(readableText(container)).toBe('');

        advance(500);
        const midway = Number(numberText(container));
        expect(midway).toBeGreaterThan(0);
        expect(midway).toBeLessThan(1000);

        advance(700);
        expect(numberText(container)).toBe('1000');
        expect(readableText(container)).toBe('1000');
    });

    it('triggers onComplete and onUpdate when finished', () => {
        const onComplete = vi.fn();
        const onUpdate = vi.fn();
        render(<CountUp isCounting end={100} duration={1} onComplete={onComplete} onUpdate={onUpdate} />);

        advance(1_200);
        expect(onComplete).toHaveBeenCalledTimes(1);
        // callback argument is elapsed animation time (seconds)
        expect(onComplete.mock.calls[0]![0]).toBeGreaterThanOrEqual(1);
        expect(onUpdate).toHaveBeenLastCalledWith(100);
    });

    it('displays target value immediately when duration=0', () => {
        const { container } = render(<CountUp isCounting end={86} duration={0} />);
        expect(numberText(container)).toBe('86');
        expect(readableText(container)).toBe('86');
    });

    it('supports thousands separator, decimals, decimal point, and prefix/suffix', () => {
        const { container } = render(
            <CountUp
                isCounting
                end={1320.5}
                decimalPlaces={1}
                thousandsSeparator=","
                suffix="points"
                prefix="¥"
                duration={0}
            />
        );
        expect(numberText(container)).toBe('1,320.5');
        expect(readableText(container)).toBe('1,320.5');
        expect(screen.getByText('points')).toBeInTheDocument();
        expect(screen.getByText('¥')).toBeInTheDocument();
    });

    it('defaults decimal places to the larger count between start and end', () => {
        const { container } = render(<CountUp isCounting start={0.5} end={2.25} duration={0} />);
        expect(numberText(container)).toBe('2.25');
    });

    it('supports custom decimal separator', () => {
        const { container } = render(
            <CountUp isCounting end={1.5} decimalPlaces={1} decimalSeparator="," duration={0} />
        );
        expect(numberText(container)).toBe('1,5');
    });

    it('formatter takes precedence over built-in formatting', () => {
        const { container } = render(
            <CountUp
                isCounting
                end={100}
                duration={0}
                thousandsSeparator=","
                formatter={(value) => `${Math.round(value)} points`}
            />
        );
        expect(numberText(container)).toBe('100 points');
        // screen reader text always uses default numeric format for readability
        expect(readableText(container)).toBe('100');
    });

    it('children render prop takes over rendering and supports reset replay', () => {
        let state: CountUpRenderState | null = null;
        const { container } = render(
            <CountUp isCounting end={10} duration={1}>
                {({ value, reset }) => {
                    state = { value, reset };
                    return `v${Math.round(value)}`;
                }}
            </CountUp>
        );
        advance(1_200);
        expect(numberText(container)).toBe('v10');

        act(() => state?.reset());
        expect(numberText(container)).toBe('v0');
        advance(1_200);
        expect(numberText(container)).toBe('v10');
    });

    it('reset(newStartAt) replays from the specified value', () => {
        let state: CountUpRenderState | null = null;
        const { container } = render(
            <CountUp isCounting start={0} end={100} duration={1}>
                {({ value, reset }) => {
                    state = { value, reset };
                    return String(Math.round(value));
                }}
            </CountUp>
        );
        advance(1_200);
        expect(numberText(container)).toBe('100');

        act(() => state?.reset(50));
        expect(numberText(container)).toBe('50');
    });

    it('all built-in easing curves reach the target value, and custom or unknown curves do not throw', () => {
        const easings: CountUpEasingName[] = ['linear', 'easeInCubic', 'easeOutCubic', 'easeInOutCubic', 'easeOutExpo'];
        const custom = vi.fn((progress: number) => progress * progress);
        const samples: CountUpEasing[] = [...easings, custom, 'not-a-curve' as CountUpEasing];

        const { container } = render(
            <div>
                {samples.map((easing, index) => (
                    <CountUp key={index} isCounting end={100} duration={1} easing={easing} />
                ))}
            </div>
        );

        advance(1_200);
        const numbers = Array.from(container.querySelectorAll(`.mk-island-count-up-number`)).map((node) => node.textContent);
        expect(numbers).toHaveLength(samples.length);
        expect(numbers.every((text) => text === '100')).toBe(true);
        expect(custom).toHaveBeenCalled();
    });

    it('updateInterval controls refresh frequency', () => {
        const { container } = render(<CountUp isCounting end={100} duration={1} updateInterval={1} easing="linear" />);
        advance(500);
        // 1s interval: still shows the start value in the first half
        expect(numberText(container)).toBe('0');
        advance(700);
        expect(numberText(container)).toBe('100');
    });

    it('setting isCounting to false pauses and setting it back to true resumes from the paused value', () => {
        const { container, rerender } = render(<CountUp isCounting end={1000} duration={2} />);
        advance(500);
        const paused = Number(numberText(container));
        expect(paused).toBeGreaterThan(0);

        rerender(<CountUp isCounting={false} end={1000} duration={2} />);
        advance(1_000);
        expect(Number(numberText(container))).toBe(paused);

        rerender(<CountUp isCounting end={1000} duration={2} />);
        advance(500);
        expect(Number(numberText(container))).toBeGreaterThan(paused);
    });

    it('replays automatically when end changes', () => {
        const { container, rerender } = render(<CountUp isCounting end={100} duration={1} />);
        advance(1_200);
        expect(numberText(container)).toBe('100');

        rerender(<CountUp isCounting end={500} duration={1} />);
        expect(numberText(container)).toBe('0');
        advance(1_200);
        expect(numberText(container)).toBe('500');
    });

    it('delays replay when onComplete returns shouldRepeat', () => {
        const onComplete = vi.fn().mockReturnValue({ shouldRepeat: true, delay: 0.5 });
        const { container } = render(<CountUp isCounting end={100} duration={1} onComplete={onComplete} />);

        advance(1_200);
        expect(onComplete).toHaveBeenCalledTimes(1);
        expect(numberText(container)).toBe('100');

        advance(600);
        expect(numberText(container)).toBe('0');

        advance(1_200);
        expect(onComplete).toHaveBeenCalledTimes(2);
        expect(numberText(container)).toBe('100');
    });

    it('replay timer scheduled with duration=0 is cancelled when dependencies change', () => {
        const onComplete = vi.fn().mockReturnValueOnce({ shouldRepeat: true, delay: 0.5 });
        const { rerender } = render(<CountUp isCounting end={10} duration={0} onComplete={onComplete} />);
        expect(onComplete).toHaveBeenCalledTimes(1);

        // duration change reruns effect: the replay timer scheduled by the previous (duration=0 branch) must be cleared
        rerender(<CountUp isCounting end={10} duration={0.3} onComplete={onComplete} />);
        advance(600); // duration=0.3 finishes (2nd callback); the old timer would have fired a replay at t=500
        advance(1_200); // allow extra time: if the old timer leaked, this round would reach the end and fire a 3rd callback
        expect(onComplete).toHaveBeenCalledTimes(2);
    });

    it('renders statically without error when requestAnimationFrame is unavailable', () => {
        vi.stubGlobal('requestAnimationFrame', undefined);
        const { container } = render(<CountUp isCounting end={100} duration={1} />);
        advance(1_200);
        expect(numberText(container)).toBe('0');
    });

    it('does not render celebration animation by default', () => {
        render(<CountUp isCounting end={10} duration={1} />);
        advance(1_200);
        expect(screen.queryByText('Perfect!')).not.toBeInTheDocument();
        expect(screen.getByRole('status')).not.toHaveClass('mk-island-count-up-celebrating');
    });

    it('does not render sticker when celebrate omits text, and hides after animation ends', () => {
        const { container } = render(<CountUp isCounting end={10} duration={1} celebrate />);
        advance(1_200);

        const root = screen.getByRole('status');
        expect(root).toHaveClass('mk-island-count-up-celebrating');
        // no sticker when text is omitted
        expect(container.querySelector(`.mk-island-count-up-badge-wrap`)).toBeNull();
        // decorative layer is hidden from assistive technologies
        expect(container.querySelector(`.mk-island-count-up-effects`)).toHaveAttribute('aria-hidden', 'true');

        advance(1_000);
        expect(root).not.toHaveClass('mk-island-count-up-celebrating');
    });

    it('celebrate.text supports arbitrary text and hides after animation ends', () => {
        const { container } = render(<CountUp isCounting end={10} duration={1} celebrate={{ text: 'Perfect!' }} />);
        advance(1_200);
        expect(screen.getByText('Perfect!')).toBeInTheDocument();

        advance(1_000);
        expect(container.querySelector(`.mk-island-count-up-badge-wrap`)).toBeNull();
    });

    it('applies size, style, border, and custom attributes', () => {
        render(
            <CountUp
                end={10}
                size="large"
                variant="island"
                bordered
                className="custom"
                aria-label="Score of this round"
                data-testid="score"
            />
        );
        const root = screen.getByRole('status');
        expect(root).toHaveClass('mk-island-count-up-large', 'mk-island-count-up-island', 'mk-island-count-up-bordered', 'custom');
        expect(root).toHaveAttribute('data-testid', 'score');
        expect(root).toHaveAccessibleName('Score of this round');
    });
});
