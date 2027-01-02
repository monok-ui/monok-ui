import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setup } from './utils';
import { Carousel } from '@monok-ui/cozy-island/react/carousel';

const slides = [<div key="1">Beach</div>, <div key="2">Plaza</div>, <div key="3">Museum</div>];

describe('Carousel', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('shows the first slide by default with complete carousel semantics', () => {
        render(<Carousel aria-label="Island photos">{slides}</Carousel>);
        expect(screen.getByRole('region', { name: 'Island photos' })).toHaveAttribute('aria-roledescription', 'carousel');
        expect(screen.getByRole('group', { name: 'Slide 1 of 3' })).toHaveAttribute('aria-hidden', 'false');
        expect(document.querySelector('[aria-label="Slide 2 of 3"]')).toHaveAttribute('aria-hidden', 'true');
    });

    it('clicking arrows and dots switches slides and triggers onChange', async () => {
        const onChange = vi.fn();
        render(<Carousel onChange={onChange}>{slides}</Carousel>);
        const user = setup();

        await user.click(screen.getByRole('button', { name: 'Next slide' }));
        expect(onChange).toHaveBeenLastCalledWith(1);
        expect(screen.getByRole('group', { name: 'Slide 2 of 3' })).toHaveAttribute('aria-hidden', 'false');

        await user.click(screen.getByRole('button', { name: 'Go to slide 3' }));
        expect(onChange).toHaveBeenLastCalledWith(2);
    });

    it('controlled activeIndex does not change on its own', async () => {
        const onChange = vi.fn();
        render(
            <Carousel activeIndex={0} onChange={onChange}>
                {slides}
            </Carousel>
        );
        await setup().click(screen.getByRole('button', { name: 'Next slide' }));
        expect(onChange).toHaveBeenCalledWith(1);
        expect(screen.getByRole('group', { name: 'Slide 1 of 3' })).toHaveAttribute('aria-hidden', 'false');
    });

    it('supports navigation via arrow keys, Home, and End', async () => {
        render(<Carousel>{slides}</Carousel>);
        const region = screen.getByRole('region');
        region.focus();
        const user = setup();
        await user.keyboard('{ArrowRight}');
        expect(screen.getByRole('group', { name: 'Slide 2 of 3' })).toHaveAttribute('aria-hidden', 'false');
        await user.keyboard('{End}');
        expect(screen.getByRole('group', { name: 'Slide 3 of 3' })).toHaveAttribute('aria-hidden', 'false');
        await user.keyboard('{Home}');
        expect(screen.getByRole('group', { name: 'Slide 1 of 3' })).toHaveAttribute('aria-hidden', 'false');
    });

    it('autoplay advances slides on interval', () => {
        vi.useFakeTimers();
        const onChange = vi.fn();
        render(
            <Carousel autoplay interval={2_000} onChange={onChange}>
                {slides}
            </Carousel>
        );
        act(() => vi.advanceTimersByTime(2_000));
        expect(onChange).toHaveBeenCalledWith(1);
        expect(screen.getByRole('group', { name: 'Slide 2 of 3' })).toHaveAttribute('aria-hidden', 'false');
    });

    it('pauses when focus enters and resumes explicitly via play control', async () => {
        const onChange = vi.fn();
        let latestTimer: TimerHandler | undefined;
        // jsdom window.setInterval returns number, but the @types/node overload (returning Timeout)
        // shadows the DOM version, so assert it back to the DOM signature here
        vi.spyOn(window, 'setInterval').mockImplementation(((handler: TimerHandler) => {
            latestTimer = handler;
            return 1;
        }) as unknown as typeof window.setInterval);
        vi.spyOn(window, 'clearInterval').mockImplementation(() => {
            latestTimer = undefined;
        });
        render(
            <Carousel autoplay interval={1_000} onChange={onChange}>
                {slides}
            </Carousel>
        );
        const user = setup();
        await user.tab();
        expect(screen.getByRole('region')).toHaveFocus();
        await user.tab();
        expect(screen.getByRole('button', { name: 'Play slides automatically' })).toHaveTextContent('Play');
        expect(latestTimer).toBeUndefined();
        expect(onChange).not.toHaveBeenCalled();

        await user.keyboard('{Enter}');
        expect(screen.getByRole('button', { name: 'Pause automatic slides' })).toHaveTextContent('Pause');
        expect(latestTimer).toBeTypeOf('function');
        act(() => (latestTimer as () => void)());
        expect(onChange).toHaveBeenCalledWith(1);
    });

    it('disables arrows at boundaries when not looping', async () => {
        render(<Carousel loop={false}>{slides}</Carousel>);
        expect(screen.getByRole('button', { name: 'Previous slide' })).toBeDisabled();
        await setup().click(screen.getByRole('button', { name: 'Go to slide 3' }));
        expect(screen.getByRole('button', { name: 'Next slide' })).toBeDisabled();
    });

    it('can hide arrows and indicator dots, and does not render controls for a single slide', () => {
        const { rerender } = render(
            <Carousel showArrows={false} showDots={false}>
                {slides}
            </Carousel>
        );
        expect(screen.queryByRole('button')).not.toBeInTheDocument();

        rerender(<Carousel>{slides[0]}</Carousel>);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
