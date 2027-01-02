import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs, type TabItem } from '@monok-ui/cozy-island/react/tabs';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

const items: TabItem[] = [
    { key: 'a', label: 'Apple', children: <div data-testid="pane-a">PaneA</div> },
    { key: 'b', label: 'Banana', children: <div data-testid="pane-b">PaneB</div> },
    { key: 'c', label: 'Cherry', children: <div data-testid="pane-c">PaneC</div> },
];

describe('Tabs', () => {
    it('first option is operable after async load and removing the current item, without firing extra onChange', async () => {
        const user = setup();
        const onChange = vi.fn();
        const { rerender } = render(<Tabs items={[]} onChange={onChange} />);
        rerender(<Tabs items={items} onChange={onChange} />);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('PaneA');
        await user.tab();
        expect(screen.getByRole('tab', { name: 'Apple' })).toHaveFocus();
        await user.keyboard('{ArrowRight}');
        expect(screen.getByRole('tabpanel')).toHaveTextContent('PaneB');
        rerender(<Tabs items={[items[2]!]} onChange={onChange} />);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('PaneC');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('async load keeps the specified default option and controlled mode does not switch by itself', () => {
        const { rerender } = render(<Tabs items={[]} defaultActiveKey="b" />);
        rerender(<Tabs items={items} defaultActiveKey="b" />);
        expect(screen.getByRole('tabpanel')).toHaveTextContent('PaneB');
        rerender(<Tabs items={items} activeKey="missing" />);
        expect(screen.queryByRole('tab', { selected: true })).toBeNull();
    });

    it('renders the first tab content by default', () => {
        render(<Tabs items={items} />);
        expect(screen.getByTestId('pane-a')).toBeInTheDocument();
        expect(screen.queryByTestId('pane-b')).not.toBeInTheDocument();
    });

    it('defaultActiveKey sets the initial active tab', () => {
        render(<Tabs items={items} defaultActiveKey="b" />);
        expect(screen.getByTestId('pane-b')).toBeInTheDocument();
    });

    it('clicking a tab switches content and fires onChange', async () => {
        const onChange = vi.fn();
        render(<Tabs items={items} onChange={onChange} />);
        await setup().click(screen.getByText('Banana'));
        expect(onChange).toHaveBeenCalledWith('b');
        expect(screen.getByTestId('pane-b')).toBeInTheDocument();
    });

    it('controlled activeKey does not update itself', async () => {
        const onChange = vi.fn();
        render(<Tabs items={items} activeKey="a" onChange={onChange} />);
        await setup().click(screen.getByText('Banana'));
        expect(onChange).toHaveBeenCalledWith('b');
        expect(screen.getByTestId('pane-a')).toBeInTheDocument();
    });

    it('when controlled, parent write-back switches the UI', async () => {
        render(
            <ControlledHost<string, string> initial="a">
                {({ value, onChange: set }) => <Tabs items={items} activeKey={value} onChange={set} />}
            </ControlledHost>
        );
        await setup().click(screen.getByText('Cherry'));
        expect(screen.getByTestId('pane-c')).toBeInTheDocument();
    });

    it('active class added to the active tab', () => {
        render(<Tabs items={items} defaultActiveKey="b" />);
        const btn = screen.getByText('Banana').closest('button')!;
        expect(btn).toHaveClass('mk-island-tabs-active');
    });

    describe('a11y', () => {
        it('tablist / tab / tabpanel roles + aria-selected + aria-controls two-way association', () => {
            render(<Tabs items={items} aria-label="Fruit" />);
            const tablist = screen.getByRole('tablist');
            expect(tablist).toHaveAttribute('aria-label', 'Fruit');

            const tabs = screen.getAllByRole('tab');
            expect(tabs).toHaveLength(items.length);
            expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
            expect(tabs[1]).toHaveAttribute('aria-selected', 'false');

            const panel = screen.getByRole('tabpanel');
            expect(panel).toHaveAttribute('aria-labelledby', tabs[0]!.id);
            expect(tabs[0]).toHaveAttribute('aria-controls', panel.id);

            // a11y contract: a tab must have an accessible name (from children label text)
            expect(tabs[0]).toHaveAccessibleName('Apple');
            expect(tabs[1]).toHaveAccessibleName('Banana');
            expect(tabs[2]).toHaveAccessibleName('Cherry');
        });

        it('roving tabindex: only the active tab is 0, others are -1', () => {
            render(<Tabs items={items} defaultActiveKey="b" />);
            const tabs = screen.getAllByRole('tab');
            expect(tabs[0]).toHaveAttribute('tabindex', '-1');
            expect(tabs[1]).toHaveAttribute('tabindex', '0');
            expect(tabs[2]).toHaveAttribute('tabindex', '-1');
        });

        it('ArrowRight / ArrowLeft switch tabs and move focus', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<Tabs items={items} onChange={onChange} />);
            const tabs = screen.getAllByRole('tab');
            tabs[0]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).toHaveBeenLastCalledWith('b');
            expect(tabs[1]).toHaveFocus();
            await user.keyboard('{ArrowLeft}');
            expect(onChange).toHaveBeenLastCalledWith('a');
            expect(tabs[0]).toHaveFocus();
        });

        it('ArrowLeft wraps from first to last; ArrowRight wraps from last to first', async () => {
            const user = userEvent.setup();
            render(<Tabs items={items} />);
            const tabs = screen.getAllByRole('tab');
            tabs[0]!.focus();
            await user.keyboard('{ArrowLeft}');
            expect(tabs[items.length - 1]).toHaveFocus();
            await user.keyboard('{ArrowRight}');
            expect(tabs[0]).toHaveFocus();
        });

        it('Home / End jump to first and last items', async () => {
            const user = userEvent.setup();
            render(<Tabs items={items} defaultActiveKey="b" />);
            const tabs = screen.getAllByRole('tab');
            tabs[1]!.focus();
            await user.keyboard('{End}');
            expect(tabs[items.length - 1]).toHaveFocus();
            await user.keyboard('{Home}');
            expect(tabs[0]).toHaveFocus();
        });
    });
});
