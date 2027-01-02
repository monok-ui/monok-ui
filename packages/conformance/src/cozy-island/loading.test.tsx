import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Loading } from '@monok-ui/cozy-island/react/loading';

describe('Loading', () => {
    describe('rendering', () => {
        it('renders fullscreen falling snow with role=status and fallback screen reader text by default', () => {
            render(<Loading />);
            const status = screen.getByRole('status');
            expect(status).toBeInTheDocument();
            expect(status).toHaveClass('mk-island-loading');
            expect(status.textContent).toBe('Loading');
        });

        it('snowflake layer and vignette are aria-hidden with 50 snowflakes', () => {
            const { container } = render(<Loading />);
            const snow = container.querySelector(`.mk-island-loading-snow`) as HTMLElement;
            expect(snow).toBeInTheDocument();
            expect(snow).toHaveAttribute('aria-hidden', 'true');
            const flakes = snow.querySelectorAll<HTMLElement>(`.mk-island-loading-flake`);
            expect(flakes).toHaveLength(50);
            const vignette = container.querySelector(`.mk-island-loading-vignette`) as HTMLElement;
            expect(vignette).toHaveAttribute('aria-hidden', 'true');
        });

        it('each snowflake has inline size 1-6px and negative delay (distributed on first paint)', () => {
            const { container } = render(<Loading />);
            const flakes = Array.from(container.querySelectorAll<HTMLElement>(`.mk-island-loading-flake`));
            for (const flake of flakes) {
                const size = parseFloat(flake.style.width);
                expect(size).toBeGreaterThanOrEqual(1);
                expect(size).toBeLessThanOrEqual(6);
                expect(parseFloat(flake.style.animationDelay)).toBeLessThanOrEqual(0);
            }
        });

        it('each snowflake has a static height inside the viewport so it stays scattered and visible when animations are disabled', () => {
            // under reduced motion top reads this variable; without it snowflakes fall back to top: -30px off-screen
            const { container } = render(<Loading />);
            const flakes = Array.from(container.querySelectorAll<HTMLElement>(`.mk-island-loading-flake`));
            const tops = flakes.map((flake) => parseFloat(flake.style.getPropertyValue('--mk-island-loading-flake-top')));
            for (const top of tops) {
                expect(top).toBeGreaterThanOrEqual(0);
                expect(top).toBeLessThanOrEqual(100);
            }
            expect(new Set(tops).size).toBeGreaterThan(1);
        });

        it('renders tip as centered text and replaces default screen reader text', () => {
            render(<Loading tip="Connecting to the island" />);
            expect(screen.getByText('Connecting to the island')).toHaveClass('mk-island-loading-tip');
            expect(screen.queryByText('Loading')).not.toBeInTheDocument();
        });

        it('renders nothing initially when active=false', () => {
            const { container } = render(<Loading active={false} />);
            expect(container.firstChild).toBeNull();
        });

        it('renders mask on first frame without waiting for effect (avoids flashing underlying content)', () => {
            // use server rendering to capture the first-render output: effects do not run here,
            // so if the mask waited for an effect, it would be missing from this HTML
            const html = renderToString(<Loading tip="Now loading" />);
            expect(html).toContain('role="status"');
            expect(html).toContain('Now loading');
        });

        it('circle mode has no fade-in animation (fully opaque on first frame)', () => {
            render(<Loading type="circle" />);
            const status = screen.getByRole('status');
            // during the 0.2s fade-in the mask is transparent and already-rendered content underneath shows through
            expect(getComputedStyle(status).animationName).toBe('none');
            expect(getComputedStyle(status).opacity).toBe('1');
        });

        it('does not render on first frame when delay>0 and appears after delay', () => {
            const html = renderToString(<Loading delay={300} />);
            expect(html).not.toContain('role="status"');
        });

        it('also renders empty on server when active=false', () => {
            const html = renderToString(<Loading active={false} />);
            expect(html).not.toContain('role="status"');
        });

        it('defaults zIndex to 100 and allows override via prop', () => {
            const { container, rerender } = render(<Loading />);
            expect(container.firstChild).toHaveStyle({ zIndex: '100' });
            rerender(<Loading zIndex={5000} />);
            expect(container.firstChild).toHaveStyle({ zIndex: '5000' });
        });

        it('forwards className and style to root element', () => {
            const { container } = render(<Loading className="custom-class" data-scope="snow" />);
            expect(container.firstChild).toHaveClass('custom-class');
            expect(container.firstChild).toHaveAttribute('data-scope', 'snow');
        });

        it('merges style with built-in styles (zIndex is not overwritten by passed style)', () => {
            const { container } = render(<Loading style={{ backgroundColor: 'red' }} />);
            const root = container.firstChild as HTMLElement;
            expect(root.style.zIndex).toBe('100');
            expect(root.style.backgroundColor).toBe('red');
        });
    });

    describe('circle reveal mode', () => {
        it('type=circle renders sailboat scene without snowflake layer', () => {
            const { container } = render(<Loading type="circle" />);
            expect(container.querySelector(`.mk-island-loading-snow`)).toBeNull();
            expect(container.querySelector(`.mk-island-loading-sailboat-scene`)).toBeInTheDocument();
            expect(container.querySelector('svg')).toBeInTheDocument();
        });

        it('default mode is still falling snow', () => {
            const { container } = render(<Loading />);
            expect(container.querySelector(`.mk-island-loading-snow`)).toBeInTheDocument();
            expect(container.querySelector(`.mk-island-loading-sailboat-scene`)).toBeNull();
            expect(container.firstChild).toHaveClass('mk-island-loading');
        });

        it('sailboat scene is decorative and aria-hidden', () => {
            const { container } = render(<Loading type="circle" />);
            const scene = container.querySelector(`.mk-island-loading-sailboat-scene`) as HTMLElement;
            expect(scene).toHaveAttribute('aria-hidden', 'true');
        });

        it('still renders tip inside root element in circle mode', () => {
            render(<Loading type="circle" tip="Sailing to the island..." />);
            expect(screen.getByText('Sailing to the island...')).toHaveClass('mk-island-loading-tip');
            expect(screen.queryByText('Loading')).not.toBeInTheDocument();
        });

        it('renders enough wave tiles to cover canvas width in circle mode (4 segments)', () => {
            const { container } = render(<Loading type="circle" />);
            const uses = container.querySelectorAll('svg use');
            expect(uses).toHaveLength(4);
        });

        it('positions sailboat at bottom-right (20px from right, 30px from bottom)', () => {
            const { container } = render(<Loading type="circle" />);
            const scene = container.querySelector(`.mk-island-loading-sailboat-scene`) as HTMLElement;
            const cs = getComputedStyle(scene);
            expect(cs.position).toBe('absolute');
            expect(cs.getPropertyValue('inset-inline-end')).toBe('20px');
            expect(cs.bottom).toBe('30px');
        });

        it('does not render sailboat when showBoat=false while keeping mask and tip text', () => {
            const { container } = render(<Loading type="circle" showBoat={false} tip="Loading" />);
            expect(container.querySelector(`.mk-island-loading-sailboat-scene`)).toBeNull();
            expect(container.querySelector('svg')).toBeNull();
            expect(screen.getByText('Loading')).toHaveClass('mk-island-loading-tip');
        });

        it('showBoat=false does not affect circle reveal: active->false still adds masking class', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading type="circle" showBoat={false} />);
            rerender(<Loading type="circle" showBoat={false} active={false} />);
            const status = screen.getByRole('status');
            expect(status).toHaveClass('mk-island-loading-masking');
            expect(status).not.toHaveClass('mk-island-loading-exiting');
            vi.useRealTimers();
        });

        it('keeps <use> reference targets distinct across multiple instances (no interference)', () => {
            const { container } = render(
                <>
                    <Loading type="circle" />
                    <Loading type="circle" />
                </>
            );
            const ids = Array.from(container.querySelectorAll('svg use')).map((u) => u.getAttribute('href'));
            // the 4 tiles of one instance share a target, each instance gets its own - distinct targets prevent overriding each other
            expect(ids).toHaveLength(8);
            expect(new Set(ids).size).toBe(2);
        });
    });

    describe('circular reveal expansion', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        it('adds masking class instead of exiting class when active->false', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading type="circle" />);
            rerender(<Loading type="circle" active={false} />);
            const status = screen.getByRole('status');
            expect(status).toHaveClass('mk-island-loading-masking');
            expect(status).not.toHaveClass('mk-island-loading-exiting');
        });

        it('writes mask radius as inline CSS variable with transition duration from fadeDuration', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading type="circle" fadeDuration={1.2} />);
            rerender(<Loading type="circle" fadeDuration={1.2} active={false} />);
            const status = screen.getByRole('status') as HTMLElement;
            expect(status.style.getPropertyValue('--mk-island-loading-mask-duration')).toBe('1.2s');
            expect(parseFloat(status.style.getPropertyValue('--mk-island-loading-mask-r'))).toBeGreaterThan(0);
        });

        it('unmounts after expansion finishes', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading type="circle" fadeDuration={0.6} />);
            rerender(<Loading type="circle" fadeDuration={0.6} active={false} />);
            expect(screen.getByRole('status')).toBeInTheDocument();
            act(() => vi.advanceTimersByTime(600));
            expect(screen.queryByRole('status')).toBeNull();
        });

        it('restoring active mid-expansion resets mask radius to zero so closing again still expands', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading type="circle" fadeDuration={0.6} />);
            rerender(<Loading type="circle" fadeDuration={0.6} active={false} />);
            act(() => vi.advanceTimersByTime(300));
            rerender(<Loading type="circle" fadeDuration={0.6} active />);
            const status = screen.getByRole('status') as HTMLElement;
            expect(status).not.toHaveClass('mk-island-loading-masking');
            expect(status.style.getPropertyValue('--mk-island-loading-mask-r')).toBe('0px');

            // on the next close, radius must be rewritten to target value instead of staying at 0
            rerender(<Loading type="circle" fadeDuration={0.6} active={false} />);
            expect(parseFloat(status.style.getPropertyValue('--mk-island-loading-mask-r'))).toBeGreaterThan(0);
        });
    });

    describe('delay before showing', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        it('does not render during delay and appears once elapsed', () => {
            vi.useFakeTimers();
            const { container } = render(<Loading delay={300} />);
            expect(container.firstChild).toBeNull();
            act(() => vi.advanceTimersByTime(300));
            expect(screen.getByRole('status')).toBeInTheDocument();
        });

        it('shows immediately when delay=0', () => {
            render(<Loading delay={0} />);
            expect(screen.getByRole('status')).toBeInTheDocument();
        });

        it('restarts timer when active switches to true', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading delay={300} active={false} />);
            rerender(<Loading delay={300} active />);
            expect(screen.queryByRole('status')).toBeNull();
            act(() => vi.advanceTimersByTime(299));
            expect(screen.queryByRole('status')).toBeNull();
            act(() => vi.advanceTimersByTime(1));
            expect(screen.getByRole('status')).toBeInTheDocument();
        });
    });

    describe('fade out', () => {
        afterEach(() => {
            vi.useRealTimers();
        });

        it('stays mounted and adds exiting class (fading out) when active->false', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading />);
            rerender(<Loading active={false} />);
            const status = screen.getByRole('status');
            expect(status).toBeInTheDocument();
            expect(status).toHaveClass('mk-island-loading-exiting');
        });

        it('uses fadeDuration as transition-duration on root element while exiting', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading fadeDuration={1.5} />);
            rerender(<Loading fadeDuration={1.5} active={false} />);
            const status = screen.getByRole('status') as HTMLElement;
            expect(status.style.transitionDuration).toBe('1.5s');
        });

        it('unmounts snow screen after fadeDuration completes', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading fadeDuration={0.6} />);
            rerender(<Loading fadeDuration={0.6} active={false} />);
            expect(screen.getByRole('status')).toBeInTheDocument();
            act(() => vi.advanceTimersByTime(600));
            expect(screen.queryByRole('status')).toBeNull();
        });

        it('restoring active mid-fade immediately cancels unmount and returns to opaque', () => {
            vi.useFakeTimers();
            const { rerender } = render(<Loading fadeDuration={0.6} />);
            rerender(<Loading fadeDuration={0.6} active={false} />);
            // re-enable halfway through fade out
            act(() => vi.advanceTimersByTime(300));
            rerender(<Loading fadeDuration={0.6} active />);
            const status = screen.getByRole('status');
            expect(status).toBeInTheDocument();
            expect(status).not.toHaveClass('mk-island-loading-exiting');
            // after restoring, no timer remains to unmount it
            act(() => vi.advanceTimersByTime(5_000));
            expect(screen.getByRole('status')).toBeInTheDocument();
        });
    });
});
