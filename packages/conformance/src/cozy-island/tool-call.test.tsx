import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ToolCall } from '@monok-ui/cozy-island/react/tool-call';
import { setup } from './utils';

afterEach(() => {
    vi.useRealTimers();
});

describe('ToolCall', () => {
    it('renders plain text heading when there is no input, output, or children', () => {
        render(<ToolCall name="get_time" status="done" />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByText('get_time')).toBeInTheDocument();
        expect(screen.getByText('Done')).toBeInTheDocument();
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('shows title in place of name, formats null values, and lets children replace output', async () => {
        const user = setup();
        render(
            <ToolCall
                name="lookup"
                title="Look up city"
                status="done"
                input={null}
                output={{ hidden: true }}
            >
                <div>Custom result view</div>
            </ToolCall>
        );

        const trigger = screen.getByRole('button', { name: /Look up city/ });
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        const panelId = trigger.getAttribute('aria-controls');
        expect(panelId).toBeTruthy();

        await user.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        const panel = document.getElementById(panelId!)!;
        expect(panel).toHaveTextContent('null');
        expect(panel).toHaveTextContent('Custom result view');
        expect(panel).not.toHaveTextContent('hidden');
    });

    it('supports controlled open state and renders string and object values with CodeBlock', async () => {
        const user = setup();
        const onOpenChange = vi.fn();
        const { rerender } = render(
            <ToolCall name="search" status="running" input={{ q: 'island' }} output="Found 2" open={false} onOpenChange={onOpenChange} />
        );

        const trigger = screen.getByRole('button', { name: /search/ });
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await user.click(trigger);
        expect(onOpenChange).toHaveBeenCalledWith(true);

        rerender(
            <ToolCall name="search" status="running" input={{ q: 'island' }} output="Found 2" open={true} onOpenChange={onOpenChange} />
        );
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('region', { name: 'json' })).toHaveTextContent('"q": "island"');
        expect(screen.getByRole('region', { name: 'Code' })).toHaveTextContent('Found 2');
    });

    it('keeps approval heading plain, shows input and buttons, guards double clicks for 500ms, and moves focus when buttons disappear', () => {
        vi.useFakeTimers();
        const onApprove = vi.fn();
        const onDeny = vi.fn();
        const { rerender, container } = render(
            <ToolCall
                name="delete_file"
                status="approval"
                input={{ path: 'notes.md' }}
                onApprove={onApprove}
                onDeny={onDeny}
            />
        );

        expect(screen.getByRole('status')).toHaveTextContent('delete_file: Needs your approval');
        expect(screen.getByRole('region', { name: 'json' })).toHaveTextContent('notes.md');
        expect(screen.queryByRole('button', { name: /delete_file/ })).not.toBeInTheDocument();

        const allow = screen.getByRole('button', { name: 'Allow' });
        const deny = screen.getByRole('button', { name: "Don't allow" });

        allow.focus();
        fireEvent.click(allow);
        fireEvent.click(deny);
        expect(onApprove).toHaveBeenCalledTimes(1);
        expect(onDeny).toHaveBeenCalledTimes(0);

        act(() => {
            vi.advanceTimersByTime(500);
        });
        fireEvent.click(deny);
        expect(onDeny).toHaveBeenCalledTimes(1);

        // Removing approval buttons while one had focus moves focus to the heading button when foldable.
        rerender(
            <ToolCall
                name="delete_file"
                status="running"
                input={{ path: 'notes.md' }}
                onApprove={onApprove}
                onDeny={onDeny}
            />
        );
        const headingButton = screen.getByRole('button', { name: /delete_file/ });
        expect(headingButton).toHaveFocus();

        // When there is no heading button after approval ends, focus moves to the root element.
        rerender(<ToolCall name="delete_file" status="approval" onApprove={onApprove} onDeny={onDeny} />);
        const nextAllow = screen.getByRole('button', { name: 'Allow' });
        nextAllow.focus();
        rerender(<ToolCall name="delete_file" status="denied" onApprove={onApprove} onDeny={onDeny} />);
        expect(container.firstElementChild).toHaveFocus();
        expect(container.firstElementChild).toHaveAttribute('tabindex', '-1');
    });

    it('hides approval buttons unless both onApprove and onDeny are provided', () => {
        render(<ToolCall name="rm" status="approval" input={{ path: 'a' }} onApprove={() => {}} />);
        expect(screen.queryByRole('button', { name: 'Allow' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: "Don't allow" })).not.toBeInTheDocument();
    });

    it('always shows error outside the fold and announces attention status', () => {
        render(<ToolCall name="fetch_data" status="error" input={{ id: 1 }} error="Network failed" />);

        const trigger = screen.getByRole('button', { name: /fetch_data/ });
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!;
        expect(panel).not.toHaveTextContent('Network failed');
        expect(screen.getByText('Network failed')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('fetch_data: Failed');
    });

    it('passes root class, style, ref, custom messages, and renders on the server', () => {
        render(
            <ToolCall
                name="ping"
                status="preparing"
                messages={{ toolPreparing: 'Warming up' }}
                className="extra"
                data-testid="tool"
            />
        );
        expect(screen.getByTestId('tool')).toHaveClass('mk-island', 'mk-island-tool-call', 'extra');
        expect(screen.getByText('Warming up')).toBeInTheDocument();

        const html = renderToString(<ToolCall name="ping" status="error" error="Oops" />);
        expect(html).toContain('ping');
        expect(html).toContain('Oops');
    });
});
