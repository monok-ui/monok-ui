import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { MessageActions } from '@monok-ui/cozy-island/react/message-actions';
import { setup } from './utils';

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('MessageActions', () => {
    it('shows only the actions whose props are provided, in order', () => {
        render(
            <MessageActions
                text="Hello"
                onRegenerate={() => {}}
                onFeedbackChange={() => {}}
                branch={{ index: 1, count: 3, onChange: () => {} }}
            >
                <button type="button">Share</button>
            </MessageActions>
        );

        const names = screen.getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent);
        expect(names).toEqual(['Previous answer', 'Next answer', 'Copy', 'Write it again', 'Good answer', 'Bad answer', 'Share']);
    });

    it('hides branch when count is 1 or less, and hides copy/regenerate/rating when omitted', () => {
        render(<MessageActions branch={{ index: 0, count: 1, onChange: () => {} }} />);
        expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('copies text, announces status, resets after two seconds, and cleans up timer on unmount', async () => {
        vi.useFakeTimers();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
        const onCopy = vi.fn();

        const { unmount } = render(<MessageActions text="Copy me" onCopy={onCopy} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
            await Promise.resolve();
        });

        expect(writeText).toHaveBeenCalledWith('Copy me');
        expect(onCopy).toHaveBeenCalledWith('Copy me');
        expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Copied');

        await act(async () => {
            vi.advanceTimersByTime(2000);
        });
        expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toBeEmptyDOMElement();

        // Start another timer and unmount before it ends.
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
            await Promise.resolve();
        });
        expect(screen.getByRole('status')).toHaveTextContent('Copied');
        unmount();
        act(() => {
            vi.advanceTimersByTime(3000);
        });
    });

    it('reports copy failure in status and button name', async () => {
        vi.useFakeTimers();
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
        });

        render(<MessageActions text="Fail me" />);
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
            await Promise.resolve();
        });

        expect(screen.getByRole('button', { name: 'Copy failed' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
    });

    it('supports uncontrolled feedback toggling back to null', async () => {
        const user = setup();
        const onFeedbackChange = vi.fn();
        render(<MessageActions defaultFeedback="up" onFeedbackChange={onFeedbackChange} />);

        const good = screen.getByRole('button', { name: 'Good answer' });
        const bad = screen.getByRole('button', { name: 'Bad answer' });
        expect(good).toHaveAttribute('aria-pressed', 'true');
        expect(bad).toHaveAttribute('aria-pressed', 'false');

        await user.click(good);
        expect(good).toHaveAttribute('aria-pressed', 'false');
        expect(onFeedbackChange).toHaveBeenLastCalledWith(null);

        await user.click(bad);
        expect(bad).toHaveAttribute('aria-pressed', 'true');
        expect(onFeedbackChange).toHaveBeenLastCalledWith('down');
    });

    it('supports controlled feedback including explicit null', async () => {
        const user = setup();
        const onFeedbackChange = vi.fn();
        const { rerender } = render(<MessageActions feedback="down" onFeedbackChange={onFeedbackChange} />);

        const bad = screen.getByRole('button', { name: 'Bad answer' });
        expect(bad).toHaveAttribute('aria-pressed', 'true');
        await user.click(bad);
        expect(onFeedbackChange).toHaveBeenCalledWith(null);
        expect(bad).toHaveAttribute('aria-pressed', 'true');

        rerender(<MessageActions feedback={null} onFeedbackChange={onFeedbackChange} />);
        expect(bad).toHaveAttribute('aria-pressed', 'false');
    });

    it('steps branches and rests buttons at ends with status announcement', async () => {
        const user = setup();
        const onChange = vi.fn();
        const { rerender } = render(<MessageActions branch={{ index: 0, count: 3, onChange }} />);

        const prev = screen.getByRole('button', { name: 'Previous answer' });
        const next = screen.getByRole('button', { name: 'Next answer' });
        expect(prev).toHaveAttribute('aria-disabled', 'true');
        expect(next).not.toHaveAttribute('aria-disabled');
        expect(screen.getByRole('status')).toHaveTextContent('Answer 1 of 3');
        expect(screen.getByText('1 / 3')).toHaveAttribute('aria-hidden', 'true');

        await user.click(prev);
        expect(onChange).not.toHaveBeenCalled();

        await user.click(next);
        expect(onChange).toHaveBeenCalledWith(1);

        rerender(<MessageActions branch={{ index: 2, count: 3, onChange }} />);
        expect(screen.getByRole('button', { name: 'Next answer' })).toHaveAttribute('aria-disabled', 'true');
        expect(screen.getByRole('status')).toHaveTextContent('Answer 3 of 3');
    });

    it('rests regenerate and branch when disabled while copy and rating keep working', async () => {
        const user = setup();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
        const onRegenerate = vi.fn();
        const onBranch = vi.fn();
        const onFeedback = vi.fn();

        render(
            <MessageActions
                disabled
                text="Still copyable"
                onRegenerate={onRegenerate}
                onFeedbackChange={onFeedback}
                branch={{ index: 1, count: 3, onChange: onBranch }}
            />
        );

        const regen = screen.getByRole('button', { name: 'Write it again' });
        const prev = screen.getByRole('button', { name: 'Previous answer' });
        const next = screen.getByRole('button', { name: 'Next answer' });
        expect(regen).toHaveAttribute('aria-disabled', 'true');
        expect(prev).toHaveAttribute('aria-disabled', 'true');
        expect(next).toHaveAttribute('aria-disabled', 'true');

        await user.click(regen);
        await user.click(prev);
        await user.click(next);
        expect(onRegenerate).not.toHaveBeenCalled();
        expect(onBranch).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: 'Copy' }));
        expect(writeText).toHaveBeenCalledWith('Still copyable');

        await user.click(screen.getByRole('button', { name: 'Good answer' }));
        expect(onFeedback).toHaveBeenCalledWith('up');
    });

    it('shows a tooltip describing each icon button on focus and supports custom messages and root props', async () => {
        const user = setup();
        const onKeyDown = vi.fn();
        const { container } = render(
            <MessageActions
                text="Hi"
                onRegenerate={() => {}}
                messages={{ copy: 'Duplicate', regenerate: 'Redo' }}
                className="custom"
                data-testid="actions"
                onKeyDown={onKeyDown}
            />
        );

        const root = screen.getByTestId('actions');
        expect(root).toHaveClass('mk-island', 'mk-island-message-actions', 'custom');

        await user.tab();
        const copyButton = screen.getByRole('button', { name: 'Duplicate' });
        expect(copyButton).toHaveFocus();
        expect(copyButton).toHaveAccessibleDescription('Duplicate');

        fireEvent.keyDown(root, { key: 'Enter' });
        expect(onKeyDown).toHaveBeenCalledTimes(1);
        expect(container.querySelector('[role="tooltip"]')).toBeInTheDocument();
    });

    it('renders on the server with renderToString', () => {
        const html = renderToString(
            <MessageActions
                text="Server"
                onRegenerate={() => {}}
                defaultFeedback="up"
                branch={{ index: 1, count: 2, onChange: () => {} }}
            />
        );
        expect(html).toContain('Answer 2 of 2');
        expect(html).toContain('Copy');
    });
});
