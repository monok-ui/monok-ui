import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Reasoning } from '@monok-ui/cozy-island/react/reasoning';
import { setup } from './utils';

afterEach(() => {
    vi.useRealTimers();
});

describe('Reasoning', () => {
    it('renders plain text heading and no button without children', () => {
        render(<Reasoning duration={4} />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByText('Thought for 4 seconds')).toBeInTheDocument();
    });

    it('uses thinking, thought, thoughtFor, and custom title headings', () => {
        const { unmount } = render(<Reasoning>Step one</Reasoning>);
        expect(screen.getByRole('button', { name: 'Thought about it' })).toBeInTheDocument();
        unmount();

        const { rerender } = render(<Reasoning streaming>Step one</Reasoning>);
        expect(screen.getByRole('button', { name: 'Thinking' })).toBeInTheDocument();

        rerender(<Reasoning duration={1}>Step one</Reasoning>);
        expect(screen.getByRole('button', { name: 'Thought for 1 second' })).toBeInTheDocument();

        rerender(
            <Reasoning duration={5} title="Checking details">
                Step one
            </Reasoning>
        );
        expect(screen.getByRole('button', { name: 'Checking details' })).toBeInTheDocument();
    });

    it('toggles open and closed with keyboard and mouse, wired via aria-controls', async () => {
        const user = setup();
        const onOpenChange = vi.fn();
        render(
            <Reasoning defaultOpen={false} onOpenChange={onOpenChange}>
                {'Line 1\nLine 2'}
            </Reasoning>
        );

        const trigger = screen.getByRole('button', { name: 'Thought about it' });
        const panelId = trigger.getAttribute('aria-controls');
        expect(panelId).toBeTruthy();
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await user.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(onOpenChange).toHaveBeenLastCalledWith(true);
        expect(document.getElementById(panelId!)?.textContent).toContain('Line 1\nLine 2');

        await user.keyboard('{Enter}');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it('supports controlled open state', async () => {
        const user = setup();
        const onOpenChange = vi.fn();
        const { rerender } = render(
            <Reasoning open={false} onOpenChange={onOpenChange}>
                Notes
            </Reasoning>
        );

        const trigger = screen.getByRole('button');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await user.click(trigger);
        expect(onOpenChange).toHaveBeenCalledWith(true);
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        rerender(
            <Reasoning open={true} onOpenChange={onOpenChange}>
                Notes
            </Reasoning>
        );
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    it('opens while streaming, auto-closes after delay, and cleans up timer on unmount', () => {
        vi.useFakeTimers();
        const onOpenChange = vi.fn();
        const { rerender, unmount } = render(
            <Reasoning streaming onOpenChange={onOpenChange}>
                Thinking deeply
            </Reasoning>
        );

        expect(screen.getByRole('button', { name: 'Thinking' })).toHaveAttribute('aria-expanded', 'true');

        rerender(
            <Reasoning streaming={false} onOpenChange={onOpenChange}>
                Thinking deeply
            </Reasoning>
        );
        expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');

        act(() => {
            vi.advanceTimersByTime(800);
        });
        expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
        expect(onOpenChange).toHaveBeenCalledWith(false);

        // Restart streaming, stop, and unmount before the 800ms close timer finishes.
        rerender(
            <Reasoning streaming onOpenChange={onOpenChange}>
                Thinking again
            </Reasoning>
        );
        rerender(
            <Reasoning streaming={false} onOpenChange={onOpenChange}>
                Thinking again
            </Reasoning>
        );
        const callsBeforeUnmount = onOpenChange.mock.calls.length;
        unmount();
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        expect(onOpenChange).toHaveBeenCalledTimes(callsBeforeUnmount);
    });

    it('respects auto=false and keeps custom messages and root props', () => {
        const onClick = vi.fn();
        render(
            <Reasoning
                streaming
                auto={false}
                messages={{ thinking: 'Working' }}
                data-testid="reasoning"
                className="extra"
                onClick={onClick}
            >
                Details
            </Reasoning>
        );

        const root = screen.getByTestId('reasoning');
        expect(root).toHaveClass('mk-island', 'mk-island-reasoning', 'extra');
        expect(screen.getByRole('button', { name: 'Working' })).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(screen.getByRole('button', { name: 'Working' }));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders on the server with renderToString', () => {
        const html = renderToString(<Reasoning duration={3}>Plan</Reasoning>);
        expect(html).toContain('Thought for 3 seconds');
        expect(html).toContain('Plan');
    });
});
