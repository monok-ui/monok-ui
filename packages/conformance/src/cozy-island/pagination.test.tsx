import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { setup } from './utils';
import { Pagination } from '@monok-ui/cozy-island/react/pagination';

describe('Pagination', () => {
    it('renders page number sequence and navigation semantics', () => {
        render(<Pagination total={50} pageSize={10} />);
        const nav = screen.getByRole('navigation', { name: 'Pagination' });
        expect(nav).toBeInTheDocument();
        [1, 2, 3, 4, 5].forEach((p) => {
            expect(screen.getByRole('button', { name: String(p) })).toBeInTheDocument();
        });
    });

    it('highlights current page and marks aria-current', () => {
        render(<Pagination total={50} pageSize={10} defaultCurrent={2} />);
        const active = screen.getByRole('button', { name: '2' });
        expect(active).toHaveClass('mk-island-pagination-active');
        expect(active).toHaveAttribute('aria-current', 'page');
    });

    it('variant defaults to orange and teal switches color class', () => {
        render(<Pagination total={50} pageSize={10} />);
        const nav = screen.getByRole('navigation', { name: 'Pagination' });
        expect(nav).toHaveClass('mk-island-pagination-orange');
        expect(nav).not.toHaveClass('mk-island-pagination-teal');
    });

    it('applies teal color class when variant="teal"', () => {
        render(<Pagination total={50} pageSize={10} variant="teal" />);
        expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveClass('mk-island-pagination-teal');
    });

    it('shows ellipses on both ends when total pages exceed 7', () => {
        render(<Pagination total={100} pageSize={10} defaultCurrent={5} />);
        // page 5 / 10: one ellipsis on each side
        expect(screen.getAllByText('···')).toHaveLength(2);
        // first and last pages are always visible
        expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument();
    });

    it('calls onChange when clicking a page number', () => {
        const onChange = vi.fn();
        render(<Pagination total={50} pageSize={10} defaultCurrent={1} onChange={onChange} />);
        fireEvent.click(screen.getByRole('button', { name: '3' }));
        expect(onChange).toHaveBeenCalledWith(3, 10);
    });

    it('disables previous on first page and next on last page', () => {
        const first = render(<Pagination total={50} pageSize={10} defaultCurrent={1} />);
        expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
        first.unmount();

        render(<Pagination total={50} pageSize={10} defaultCurrent={5} />);
        expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    });

    it('showTotal displays total count', () => {
        render(<Pagination total={123} pageSize={10} showTotal />);
        expect(screen.getByText('123 in total')).toBeInTheDocument();
    });

    it('controlled mode: clicking does not change page when external current stays unchanged', () => {
        const onChange = vi.fn();
        const { rerender } = render(<Pagination total={50} pageSize={10} current={1} onChange={onChange} />);
        fireEvent.click(screen.getByRole('button', { name: '2' }));
        expect(onChange).toHaveBeenCalledWith(2, 10);
        // controlled: highlight stays on page 1 without rerender
        expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
        rerender(<Pagination total={50} pageSize={10} current={2} onChange={onChange} />);
        expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
    });

    describe('page size menu positioning', () => {
        afterEach(() => {
            vi.restoreAllMocks();
            vi.unstubAllGlobals();
        });

        async function openMenu(at: DOMRect, height: number, options = [10, 20, 50, 100]) {
            vi.stubGlobal('innerHeight', 400);
            const menuHeight = vi.spyOn(HTMLUListElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
            const onChange = vi.fn();
            const user = setup();
            const { container } = render(
                <div style={{ overflow: 'auto', height: 80 }}>
                    <Pagination total={100} showSizeChanger pageSizeOptions={options} onShowSizeChange={onChange} />
                </div>
            );
            const trigger = screen.getByRole('combobox', { name: /\/ page/ });
            const rect = vi.spyOn(trigger.parentElement!, 'getBoundingClientRect').mockReturnValue(at);
            await user.click(trigger);
            const list = screen.getByRole('listbox');
            expect(container).not.toContainElement(list);
            expect(trigger).toHaveAttribute('aria-controls', list.id);
            const scroll = () => act(() => void container.firstElementChild!.dispatchEvent(new Event('scroll')));
            return { user, trigger, rect, layer: list.parentElement!, list, menuHeight, onChange, scroll };
        }

        it('escapes clipping, opens above with the original gap, follows the trigger and stays selectable', async () => {
            const { user, rect, layer, onChange, scroll } = await openMenu(new DOMRect(120, 250, 100, 34), 152);
            expect(getComputedStyle(layer).position).toBe('fixed');
            expect(layer).toHaveStyle({ left: '120px', top: '90px' });
            rect.mockReturnValue(new DOMRect(100, 230, 100, 34));
            scroll();
            expect(layer).toHaveStyle({ left: '100px', top: '70px' });
            await user.click(screen.getByRole('option', { name: '20 / page' }));
            expect(onChange).toHaveBeenCalledWith(1, 20);
        });

        it('opens below near the top of the window and closes after an option is taken', async () => {
            const { user, layer, list, onChange } = await openMenu(new DOMRect(0, 8, 100, 34), 152);
            expect(layer).toHaveStyle({ top: '50px', overflow: 'visible' });
            await user.click(screen.getByRole('option', { name: '20 / page' }));
            expect(onChange).toHaveBeenCalledWith(1, 20);
            expect(list).not.toBeInTheDocument();
        });

        it('moves below once there is no room above any more', async () => {
            const { rect, layer, scroll } = await openMenu(new DOMRect(0, 160, 100, 34), 152);
            expect(layer).toHaveStyle({ top: '0px' });
            rect.mockReturnValue(new DOMRect(0, 70, 100, 34));
            scroll();
            expect(layer).toHaveStyle({ top: '112px' });
        });

        it('scrolls on the side with more room where neither has enough, and no longer once there is', async () => {
            const { layer } = await openMenu(new DOMRect(0, 210, 100, 34), 340);
            expect(layer).toHaveStyle({ top: '0px', maxHeight: '202px', overflow: 'auto' });
            // Chromium puts what scrolls into the Tab order.
            expect(layer).toHaveAttribute('tabindex', '-1');
            vi.stubGlobal('innerHeight', 700);
            act(() => void window.dispatchEvent(new Event('resize')));
            expect(layer).toHaveStyle({ top: '252px', overflow: 'visible' });
        });
    });

    it('works with the keyboard alone: arrows, Home, End, Enter, and Escape without a change', async () => {
        const user = setup();
        const onChange = vi.fn();
        render(<Pagination total={100} showSizeChanger onShowSizeChange={onChange} />);
        const trigger = screen.getByRole('combobox', { name: /\/ page/ });
        trigger.focus();
        const at = () => document.getElementById(trigger.getAttribute('aria-activedescendant') ?? '')?.textContent;
        await user.keyboard('{ArrowDown}');
        expect(at()).toBe('10 / page');
        await user.keyboard('{End}');
        expect(at()).toBe('100 / page');
        await user.keyboard('{Home}{ArrowDown}');
        expect(at()).toBe('20 / page');
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(onChange).not.toHaveBeenCalled();
        await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
        expect(onChange).toHaveBeenCalledWith(1, 20);
        expect(trigger).toHaveFocus();
    });

    it('page size menu closes when Tab leaves and later Escape does not steal focus back', async () => {
        const user = setup();
        render(
            <>
                <Pagination total={100} showSizeChanger />
                <button>Next field</button>
            </>
        );
        const trigger = screen.getByRole('combobox', { name: /\/ page/ });
        await user.click(trigger);
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        await user.tab();
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        await user.keyboard('{Escape}');
        expect(screen.getByRole('button', { name: 'Next field' })).toHaveFocus();
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('page size menu allows selecting options by mouse without losing click on trigger blur', async () => {
        const user = setup();
        const onChange = vi.fn();
        render(<Pagination total={100} showSizeChanger pageSizeOptions={[10, 20]} onShowSizeChange={onChange} />);
        await user.click(screen.getByRole('combobox', { name: /\/ page/ }));
        await user.click(screen.getByRole('option', { name: '20 / page' }));
        expect(onChange).toHaveBeenCalledWith(1, 20);
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('showSizeChanger switches page size and calls onShowSizeChange', () => {
        const onShowSizeChange = vi.fn();
        const onChange = vi.fn();
        render(
            <Pagination
                total={100}
                pageSize={10}
                current={10}
                showSizeChanger
                pageSizeOptions={[10, 20, 50]}
                onShowSizeChange={onShowSizeChange}
                onChange={onChange}
            />
        );
        fireEvent.click(screen.getByRole('combobox', { name: 'Items per page, 10 / page' }));
        fireEvent.click(screen.getByText('20 / page'));
        // 100 items / 20 per page = 5 pages, original page 10 clamps to page 5
        expect(onShowSizeChange).toHaveBeenCalledWith(5, 20);
        expect(onChange).toHaveBeenCalledWith(5, 20);
    });

    it('showQuickJumper jumps to entered page on Enter and clamps out-of-range values', () => {
        const onChange = vi.fn();
        render(<Pagination total={100} pageSize={10} defaultCurrent={1} showQuickJumper onChange={onChange} />);
        const input = screen.getByRole('textbox', { name: 'Go to page' });
        fireEvent.change(input, { target: { value: '99' } });
        fireEvent.keyDown(input, { key: 'Enter' });
        expect(onChange).toHaveBeenCalledWith(10, 10);
        expect(input).toHaveValue('');
    });

    it('pressing Enter during a quick page jump does not submit the enclosing form, while blur jump and explicit submit still work', async () => {
        const user = setup();
        const onChange = vi.fn();
        const onSubmit = vi.fn((event) => event.preventDefault());
        render(
            <form onSubmit={onSubmit}>
                <Pagination total={100} showQuickJumper onChange={onChange} />
                <button type="submit">Save</button>
            </form>
        );
        const input = screen.getByRole('textbox', { name: 'Go to page' });
        await user.type(input, '3{Enter}');
        expect(onChange).toHaveBeenCalledWith(3, 10);
        expect(input).toHaveValue('');
        expect(onSubmit).not.toHaveBeenCalled();
        await user.type(input, '5');
        await user.tab();
        expect(onChange).toHaveBeenLastCalledWith(5, 10);
        expect(onChange).toHaveBeenCalledTimes(2);
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(onSubmit).toHaveBeenCalledOnce();
    });

    it('disabled disables all interaction', () => {
        render(<Pagination total={50} pageSize={10} defaultCurrent={2} disabled />);
        expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: '3' })).toBeDisabled();
    });
});
