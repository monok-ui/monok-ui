import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { setup } from './utils';
import { UptimeBar, type UptimeBarItem } from '@monok-ui/cozy-island/react/uptime-bar';

const SAMPLE_ITEMS: UptimeBarItem[] = [
    { key: 'd1', status: 'operational', label: '03-01', description: '32ms latency · 0% loss' },
    { key: 'd2', status: 'degraded', label: '03-02', description: '180ms latency · 1.2% loss' },
    { key: 'd3', status: 'outage', label: '03-03', description: 'Node timed out · 100% loss' },
    { key: 'd4', status: 'maintenance', label: '03-04' },
    { key: 'd5', status: 'unknown', label: '03-05' },
];

describe('UptimeBar', () => {
    it('renders all status bars in order and maps status class names', () => {
        render(<UptimeBar items={SAMPLE_ITEMS} />);
        const bars = screen.getAllByRole('button');
        expect(bars).toHaveLength(5);
        expect(bars[0]).toHaveClass('mk-island-uptime-bar-status-operational');
        expect(bars[1]).toHaveClass('mk-island-uptime-bar-status-degraded');
        expect(bars[2]).toHaveClass('mk-island-uptime-bar-status-outage');
        expect(bars[3]).toHaveClass('mk-island-uptime-bar-status-maintenance');
        expect(bars[4]).toHaveClass('mk-island-uptime-bar-status-unknown');
    });

    it('maps size class names and defaults to middle', () => {
        const { container, rerender } = render(<UptimeBar items={SAMPLE_ITEMS} />);
        expect(container.querySelector(`.mk-island-uptime-bar-track`)).toHaveClass('mk-island-uptime-bar-size-middle');

        rerender(<UptimeBar items={SAMPLE_ITEMS} size="small" />);
        expect(container.querySelector(`.mk-island-uptime-bar-track`)).toHaveClass('mk-island-uptime-bar-size-small');

        rerender(<UptimeBar items={SAMPLE_ITEMS} size="large" />);
        expect(container.querySelector(`.mk-island-uptime-bar-track`)).toHaveClass('mk-island-uptime-bar-size-large');
    });

    it('supports custom color per point and skips default status class names', () => {
        render(<UptimeBar items={[{ status: 'operational', label: '03-01', color: 'var(--mk-island-solid-purple)' }]} />);
        const bar = screen.getByRole('button');
        expect(bar).not.toHaveClass('mk-island-uptime-bar-status-operational');
        expect(bar.style.getPropertyValue('--mk-island-uptime-bar-color')).toBe('var(--mk-island-solid-purple)');
    });

    it('shows the default tooltip on hover and closes on leave', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        render(<UptimeBar items={SAMPLE_ITEMS} onActiveChange={onActiveChange} />);

        const bars = screen.getAllByRole('button');
        await user.hover(bars[1]!);

        const tooltip = screen.getByRole('tooltip');
        expect(tooltip).toHaveTextContent('03-02');
        expect(tooltip).toHaveTextContent('Degraded');
        expect(tooltip).toHaveTextContent('180ms latency · 1.2% loss');
        expect(bars[1]).toHaveAttribute('aria-describedby', tooltip.id);
        expect(onActiveChange).toHaveBeenLastCalledWith(SAMPLE_ITEMS[1], 1);

        await user.unhover(bars[1]!);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(onActiveChange).toHaveBeenLastCalledWith(null, null);
    });

    it('Escape closes the tooltip in pure hover mode while keeping focus and default behavior of the external search input', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        const onKeyDown = vi.fn();
        render(
            <>
                <input type="search" defaultValue="Keyword" onKeyDown={onKeyDown} />
                <UptimeBar items={SAMPLE_ITEMS} onActiveChange={onActiveChange} />
            </>
        );
        await user.tab();
        const first = screen.getByRole('button', { name: /03-01/ });
        await user.hover(first);
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-01');
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(first).not.toHaveAttribute('aria-describedby');
        expect(onActiveChange).toHaveBeenLastCalledWith(null, null);
        expect(screen.getByRole('searchbox')).toHaveFocus();
        expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape', defaultPrevented: false }));
        await user.tab();
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-01');
    });

    it('restores keyboard-focused tooltip and aria association after mouse leave, without restoring once closed by Escape', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        render(<UptimeBar items={SAMPLE_ITEMS} onActiveChange={onActiveChange} />);
        const [first, second] = screen.getAllByRole('button');
        await user.tab();
        await user.hover(second!);
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-02');
        await user.unhover(second!);
        expect(first).toHaveFocus();
        const tip = screen.getByRole('tooltip');
        expect(tip).toHaveTextContent('03-01');
        expect(first).toHaveAttribute('aria-describedby', tip.id);
        expect(second).not.toHaveAttribute('aria-describedby');
        expect(onActiveChange).toHaveBeenLastCalledWith(SAMPLE_ITEMS[0], 0);
        expect(onActiveChange).not.toHaveBeenCalledWith(null, null);

        await user.hover(second!);
        await user.keyboard('{Escape}');
        await user.unhover(second!);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(first).not.toHaveAttribute('aria-describedby');
        expect(onActiveChange).toHaveBeenLastCalledWith(null, null);
        await user.keyboard('{ArrowRight}');
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-02');
        await user.tab();
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('hides tooltips of single items and empty strings from renderers while keeping numeric zero', async () => {
        const user = setup();
        const items: UptimeBarItem[] = [
            { status: 'unknown', tooltip: '' },
            { status: 'maintenance', description: '' },
            { status: 'operational', description: 0 },
        ];
        render(<UptimeBar items={items} tooltipRender={(item) => item.description ?? 'Default'} />);
        const bars = screen.getAllByRole('button');
        for (const bar of bars.slice(0, 2)) {
            await user.hover(bar);
            expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
            expect(bar).not.toHaveAttribute('aria-describedby');
        }
        await user.hover(bars[2]!);
        expect(screen.getByRole('tooltip')).toHaveTextContent('0');
    });

    it('tooltip priority: item.tooltip > tooltipRender > default display, with support for hiding', async () => {
        const user = setup();
        const items: UptimeBarItem[] = [
            { status: 'operational', label: 'A', tooltip: <span>Own tip of this point</span> },
            { status: 'degraded', label: 'B' },
        ];
        const tooltipRender = vi.fn((item: UptimeBarItem, idx: number) => `renderer:${idx}:${item.status}`);

        const { rerender } = render(<UptimeBar items={items} tooltipRender={tooltipRender} />);
        const bars = screen.getAllByRole('button');

        await user.hover(bars[0]!);
        expect(screen.getByRole('tooltip')).toHaveTextContent('Own tip of this point');
        expect(tooltipRender).not.toHaveBeenCalled();

        await user.hover(bars[1]!);
        expect(screen.getByRole('tooltip')).toHaveTextContent('renderer:1:degraded');

        // no tooltip rendered when tooltipRender returns null
        rerender(<UptimeBar items={items} tooltipRender={() => null} />);
        await user.hover(screen.getAllByRole('button')[1]!);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

        // tooltip={false} disables tooltips entirely
        rerender(<UptimeBar items={items} tooltip={false} />);
        await user.hover(screen.getAllByRole('button')[0]!);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('supports statusLabels text overrides and click callbacks', async () => {
        const user = setup();
        const onItemClick = vi.fn();
        render(
            <UptimeBar
                items={[{ status: 'operational', label: 'Day 1' }]}
                statusLabels={{ operational: 'Operational' }}
                onItemClick={onItemClick}
            />
        );

        const bar = screen.getByRole('button', { name: 'Day 1, Operational' });
        expect(bar).toHaveClass('mk-island-uptime-bar-clickable');
        await user.click(bar);
        expect(onItemClick).toHaveBeenCalledWith({ status: 'operational', label: 'Day 1' }, 0);
    });

    it('supports roving tabindex and keyboard navigation with arrow keys, Home, End and Escape', async () => {
        const user = setup();
        render(
            <div>
                <UptimeBar items={SAMPLE_ITEMS} />
                <button type="button">Outside button</button>
            </div>
        );

        const bars = screen.getAllByRole('button').slice(0, 5);
        expect(bars[0]).toHaveAttribute('tabindex', '0');
        expect(bars[1]).toHaveAttribute('tabindex', '-1');

        await user.tab();
        expect(bars[0]).toHaveFocus();
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-01');

        await user.keyboard('{ArrowRight}');
        expect(bars[1]).toHaveFocus();
        expect(bars[1]).toHaveAttribute('tabindex', '0');
        expect(bars[0]).toHaveAttribute('tabindex', '-1');
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-02');

        await user.keyboard('{End}');
        expect(bars[4]).toHaveFocus();
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-05');

        await user.keyboard('{ArrowLeft}');
        expect(bars[3]).toHaveFocus();

        await user.keyboard('{Home}');
        expect(bars[0]).toHaveFocus();

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

        // Tab leaving the whole status bar group jumps straight to the external button
        await user.tab();
        expect(screen.getByRole('button', { name: 'Outside button' })).toHaveFocus();
    });

    it('constrains the tooltip within the track container when measuring coordinates of boundary time slices', async () => {
        const user = setup();
        const { container } = render(<UptimeBar items={SAMPLE_ITEMS} />);
        const wrap = container.querySelector(`.mk-island-uptime-bar-track-wrap`) as HTMLElement;
        const bars = screen.getAllByRole('button');

        vi.spyOn(wrap, 'clientWidth', 'get').mockReturnValue(300);
        vi.spyOn(bars[0]!, 'offsetWidth', 'get').mockReturnValue(10);
        vi.spyOn(bars[4]!, 'offsetWidth', 'get').mockReturnValue(10);
        vi.spyOn(bars[4]!, 'offsetLeft', 'get').mockReturnValue(290);
        await user.tab();
        const tip = screen.getByRole('tooltip');
        vi.spyOn(tip, 'offsetWidth', 'get').mockReturnValue(140);

        await user.keyboard('{End}');
        expect(tip.style.left).toBe('160px');
        await user.keyboard('{Home}');
        expect(tip.style.left).toBe('0px');
    });

    it('re-picks tooltip direction when collapsing content above only moves the track, and stops measuring once closed', async () => {
        const user = setup();
        const { container } = render(<UptimeBar items={SAMPLE_ITEMS} />);
        const wrap = container.querySelector(`.mk-island-uptime-bar-track-wrap`) as HTMLElement;
        vi.spyOn(wrap, 'clientWidth', 'get').mockReturnValue(300);
        vi.spyOn(wrap, 'offsetHeight', 'get').mockReturnValue(28);
        const rect = vi.spyOn(wrap, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 150, 300, 28));
        await user.tab();
        const tip = screen.getByRole('tooltip');
        vi.spyOn(tip, 'offsetWidth', 'get').mockReturnValue(140);
        vi.spyOn(tip, 'offsetHeight', 'get').mockReturnValue(80);
        await user.keyboard('{End}');
        expect(tip).toHaveAttribute('data-placement', 'top');
        rect.mockReturnValue(new DOMRect(0, 32, 300, 28));
        await waitFor(() => expect(tip).toHaveAttribute('data-placement', 'bottom'));
        rect.mockReturnValue(new DOMRect(0, 150, 300, 28));
        await waitFor(() => expect(tip).toHaveAttribute('data-placement', 'top'));
        await user.keyboard('{Escape}');
        rect.mockClear();
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        expect(rect).not.toHaveBeenCalled();
    });

    it('computes percentage padding from new scroll container height when the track does not move, and stops listening after tooltip closes', async () => {
        const user = setup();
        const observe = vi.fn();
        const disconnect = vi.fn();
        let resize!: () => void;
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe = observe;
                disconnect = disconnect;
                constructor(callback: () => void) {
                    resize = callback;
                }
            }
        );
        try {
            const { container } = render(<UptimeBar items={SAMPLE_ITEMS} />);
            const wrap = container.querySelector(`.mk-island-uptime-bar-track-wrap`) as HTMLElement;
            container.style.overflowY = 'auto';
            container.style.scrollPaddingTop = '10%';
            let height = 300;
            vi.spyOn(container, 'clientHeight', 'get').mockImplementation(() => height);
            vi.spyOn(container, 'offsetHeight', 'get').mockImplementation(() => height);
            vi.spyOn(container, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 0, 300, height));
            vi.spyOn(wrap, 'clientWidth', 'get').mockReturnValue(300);
            vi.spyOn(wrap, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 140, 300, 28));
            await user.tab();
            const tip = screen.getByRole('tooltip');
            vi.spyOn(tip, 'offsetWidth', 'get').mockReturnValue(140);
            vi.spyOn(tip, 'offsetHeight', 'get').mockReturnValue(80);
            act(() => resize());
            expect(observe).toHaveBeenCalledWith(container);
            expect(tip).toHaveAttribute('data-placement', 'top');

            height = 600;
            act(() => resize());
            expect(tip).toHaveAttribute('data-placement', 'bottom');
            await user.keyboard('{Escape}');
            expect(disconnect).toHaveBeenCalled();
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it('renders optional bottom labels and summary, omitting them when not passed', () => {
        const { container, rerender } = render(<UptimeBar items={SAMPLE_ITEMS} />);
        expect(container.querySelector(`.mk-island-uptime-bar-footer`)).not.toBeInTheDocument();

        rerender(<UptimeBar items={SAMPLE_ITEMS} startLabel="90 days ago" summary="99.92% uptime" endLabel="Today" />);
        expect(screen.getByText('90 days ago')).toBeInTheDocument();
        expect(screen.getByText('99.92% uptime')).toBeInTheDocument();
        expect(screen.getByText('Today')).toBeInTheDocument();
        expect(container.querySelectorAll(`.mk-island-uptime-bar-footer-rule`)).toHaveLength(2);
    });

    it('renders emptyText for empty data, and supports animated={false} and custom ariaLabel', () => {
        const { rerender } = render(<UptimeBar items={[]} emptyText="Nothing probed yet" />);
        expect(screen.getByText('Nothing probed yet')).toBeInTheDocument();

        rerender(
            <UptimeBar
                items={[{ status: 'operational', ariaLabel: 'Own label' }]}
                animated={false}
                aria-label="Hong Kong node"
            />
        );
        expect(screen.getByRole('group', { name: 'Hong Kong node' })).toBeInTheDocument();
        const bar = screen.getByRole('button', { name: 'Own label' });
        expect(bar).not.toHaveClass('mk-island-uptime-bar-animated');
    });

    it('after scroll updates focus, tooltip and activation callback follow the same time slice', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        const onItemClick = vi.fn();
        const renderWindow = (start: number) => (
            <UptimeBar
                items={SAMPLE_ITEMS.slice(start, start + 3)}
                onActiveChange={onActiveChange}
                onItemClick={onItemClick}
            />
        );
        const { rerender } = render(renderWindow(0));
        await user.tab();
        await user.keyboard('{ArrowRight}');
        const focused = screen.getByRole('button', { name: /03-02/ });
        onActiveChange.mockClear();

        rerender(renderWindow(1));
        expect(focused).toHaveFocus();
        expect(focused).toHaveAttribute('tabindex', '0');
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-02');
        expect(onActiveChange).toHaveBeenCalledWith(SAMPLE_ITEMS[1], 0);
        await user.keyboard('{Enter}');
        expect(onItemClick).toHaveBeenCalledWith(SAMPLE_ITEMS[1], 0);
        rerender(renderWindow(1));
        expect(onActiveChange).toHaveBeenCalledTimes(1);

        rerender(renderWindow(2));
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(onActiveChange).toHaveBeenLastCalledWith(null, null);
        expect(screen.getAllByRole('button')[0]).toHaveAttribute('tabindex', '0');
    });

    it('reloading the same batch of data after clearing does not restore removed highlights and focus entry', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        const bar = <UptimeBar items={SAMPLE_ITEMS} onActiveChange={onActiveChange} />;
        const { rerender } = render(bar);
        await user.tab();
        await user.keyboard('{End}');
        onActiveChange.mockClear();
        rerender(<UptimeBar items={[]} onActiveChange={onActiveChange} />);
        rerender(bar);
        expect(onActiveChange).toHaveBeenCalledExactlyOnceWith(null, null);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(screen.getAllByRole('button')[0]).toHaveAttribute('tabindex', '0');
    });

    it('numeric and string forms of the same key do not interfere with each other', async () => {
        const user = setup();
        const onActiveChange = vi.fn();
        const onItemClick = vi.fn();
        const items = [
            { ...SAMPLE_ITEMS[0]!, key: 1 },
            { ...SAMPLE_ITEMS[1]!, key: '1' },
        ];
        render(<UptimeBar items={items} onActiveChange={onActiveChange} onItemClick={onItemClick} />);
        await user.tab();
        await user.keyboard('{ArrowRight}');
        const [first, second] = screen.getAllByRole('button');
        expect(first).toHaveAttribute('tabindex', '-1');
        expect(second).toHaveAttribute('tabindex', '0');
        expect(second).toHaveFocus();
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-02');
        expect(onActiveChange).toHaveBeenLastCalledWith(items[1], 1);
        await user.keyboard('{Enter}');
        expect(onItemClick).toHaveBeenCalledWith(items[1], 1);
    });

    it('time slices without key update by index and do not conflict with explicit numeric keys', async () => {
        const user = setup();
        const { rerender } = render(<UptimeBar items={[{ status: 'operational' }]} />);
        await user.tab();
        rerender(<UptimeBar items={[{ status: 'degraded' }]} />);
        expect(screen.getByRole('tooltip')).toHaveTextContent('Degraded');
        rerender(<UptimeBar items={[{ key: 0, status: 'degraded' }]} />);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('safely shrinks current focus and highlight state after the item count decreases', async () => {
        const user = setup();
        const { rerender } = render(<UptimeBar items={SAMPLE_ITEMS} />);
        const bars = screen.getAllByRole('button');
        await user.hover(bars[4]!);
        expect(screen.getByRole('tooltip')).toHaveTextContent('03-05');

        rerender(<UptimeBar items={SAMPLE_ITEMS.slice(0, 2)} />);
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(2);
    });
});
