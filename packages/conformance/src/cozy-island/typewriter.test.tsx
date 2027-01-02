import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { Typewriter } from '@monok-ui/cozy-island/react/typewriter';

describe('Typewriter', () => {
    it('shows all text directly when autoPlay=false', () => {
        render(<Typewriter autoPlay={false}>Hello</Typewriter>);
        expect(screen.getByText('Hello')).toBeInTheDocument();
    });

    it('reveals text character by character at speed when autoPlay=true', () => {
        vi.useFakeTimers();
        const { container } = render(
            <Typewriter speed={50} autoPlay>
                ABCD
            </Typewriter>
        );
        // initially 0 characters
        expect(container.textContent).toBe('');
        act(() => {
            vi.advanceTimersByTime(50);
        });
        expect(container.textContent).toBe('A');
        act(() => {
            vi.advanceTimersByTime(150);
        });
        expect(container.textContent).toBe('ABCD');
        vi.useRealTimers();
    });

    it('fires onDone when finished', () => {
        vi.useFakeTimers();
        const onDone = vi.fn();
        render(
            <Typewriter speed={20} autoPlay onDone={onDone}>
                AB
            </Typewriter>
        );
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(onDone).toHaveBeenCalled();
        vi.useRealTimers();
    });

    it('preserves structure of nested elements (such as <strong/>)', () => {
        render(
            <Typewriter autoPlay={false}>
                <strong data-testid="bold">Bold</strong>Tail
            </Typewriter>
        );
        expect(screen.getByTestId('bold')).toBeInTheDocument();
        expect(screen.getByTestId('bold')).toHaveTextContent('Bold');
    });

    it('replays from the start after trigger changes', () => {
        vi.useFakeTimers();
        const { rerender, container } = render(
            <Typewriter speed={20} trigger={1}>
                AB
            </Typewriter>
        );
        act(() => {
            vi.advanceTimersByTime(200);
        });
        expect(container.textContent).toBe('AB');
        rerender(
            <Typewriter speed={20} trigger={2}>
                AB
            </Typewriter>
        );
        // resets to 0 after trigger changes
        expect(container.textContent).toBe('');
        vi.useRealTimers();
    });
});
