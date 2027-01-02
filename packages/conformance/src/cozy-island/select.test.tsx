import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { setup } from './utils';
import { Select, type SelectOption } from '@monok-ui/cozy-island/react/select';

const options: SelectOption[] = [
    { key: 'a', label: 'Apple' },
    { key: 'b', label: 'Banana' },
    { key: 'c', label: 'Cherry' },
];

const Host = ({
    onChange,
    initial = '',
    disabled,
}: {
    onChange?: (k: string) => void;
    initial?: string;
    disabled?: boolean;
}) => {
    const [v, setV] = useState(initial);
    return (
        <Select
            options={options}
            value={v}
            disabled={disabled}
            onChange={(k) => {
                setV(k);
                onChange?.(k);
            }}
        />
    );
};

describe('Select', () => {
    it('shows placeholder when nothing is selected', () => {
        render(<Select options={options} value="" onChange={() => {}} placeholder="Select" />);
        expect(screen.getByText('Select')).toBeInTheDocument();
    });

    it('shows the matching label when selected', () => {
        render(<Select options={options} value="b" onChange={() => {}} />);
        expect(screen.getByText('Banana')).toBeInTheDocument();
    });

    it('uncontrolled: defaultValue applies, updates itself after selection and fires onChange', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<Select options={options} defaultValue="b" onChange={onChange} />);
        expect(screen.getByText('Banana')).toBeInTheDocument();

        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        await user.click(screen.getByText('Cherry'));

        expect(onChange).toHaveBeenCalledWith('c');
        expect(screen.getByText('Cherry')).toBeInTheDocument();
    });

    it('className and style pass through to the outer container', () => {
        const { container } = render(
            <Select options={options} value="" onChange={() => {}} className="consumer-select" style={{ width: 240 }} />
        );
        const wrapper = container.querySelector('.consumer-select') as HTMLElement;
        expect(wrapper).toBeInTheDocument();
        expect(wrapper).toHaveStyle({ width: '240px' });
    });

    it('clicking trigger expands the dropdown, clicking again collapses it', async () => {
        const user = userEvent.setup();
        render(<Select options={options} value="" onChange={() => {}} />);
        expect(screen.queryByText('Apple')).not.toBeInTheDocument();
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        expect(screen.getByText('Apple')).toBeInTheDocument();
        expect(screen.getByText('Cherry')).toBeInTheDocument();
        await user.click(trigger);
        expect(screen.queryByText('Apple')).not.toBeInTheDocument();
    });

    it('selecting an item fires onChange and closes the dropdown', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<Host onChange={onChange} />);
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        await user.click(screen.getByText('Apple'));
        expect(onChange).toHaveBeenCalledWith('a');
    });

    it('clicking trigger when disabled does not expand the dropdown', async () => {
        const user = userEvent.setup();
        render(<Host disabled />);
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        expect(screen.queryByText('Apple')).not.toBeInTheDocument();
        expect(trigger.parentElement).toHaveClass('mk-island-select-disabled');
    });

    it('clicking outside closes the dropdown', async () => {
        const user = userEvent.setup();
        render(
            <div>
                <Select options={options} value="" onChange={() => {}} />
                <button data-testid="outside">outside</button>
            </div>
        );
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        expect(screen.getByText('Apple')).toBeInTheDocument();
        await user.click(screen.getByTestId('outside'));
        expect(screen.queryByText('Apple')).not.toBeInTheDocument();
    });

    it('mouse enter/leave on an option toggles the hovered style', async () => {
        const user = userEvent.setup();
        render(<Host />);
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        const dropdownEl = document.querySelector(`.mk-island-select-dropdown`) as HTMLElement;
        const banana = Array.from(dropdownEl.querySelectorAll(`.mk-island-select-option`)).find((el) =>
            el.textContent?.includes('Banana')
        ) as HTMLElement;
        const weightBefore = getComputedStyle(banana).fontWeight;
        await user.hover(banana);
        const weightAfter = getComputedStyle(banana).fontWeight;
        expect(weightAfter).toBe('700');
        expect(weightBefore).not.toBe(weightAfter);
        await user.unhover(banana);
    });

    it('current selected item has the active class and renders pillBar', async () => {
        const user = userEvent.setup();
        render(<Host initial="b" />);
        const trigger = document.querySelector(`.mk-island-select-trigger`) as HTMLElement;
        await user.click(trigger);
        const dropdownEl = document.querySelector(`.mk-island-select-dropdown`) as HTMLElement;
        const banana = Array.from(dropdownEl.querySelectorAll(`.mk-island-select-option`)).find((el) =>
            el.textContent?.includes('Banana')
        ) as HTMLElement;
        expect(banana).toHaveClass('mk-island-select-active');
        expect(banana.querySelector(`.mk-island-select-pill-bar`)).toBeInTheDocument();
    });

    describe('positioning strategy', () => {
        afterEach(() => {
            vi.restoreAllMocks();
            vi.unstubAllGlobals();
        });

        const openAt = async (x: number, y: number, placement: 'bottom' | 'side' = 'bottom') => {
            vi.stubGlobal('innerWidth', 600);
            vi.stubGlobal('innerHeight', 480);
            vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(160);
            vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(180);
            const { container } = render(<Select options={options} placement={placement} />);
            const trigger = screen.getByRole('combobox');
            const rect = vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, y, 100, 40));
            await setup().click(trigger);
            const dropdown = screen.getByRole('listbox');
            expect(container).not.toContainElement(dropdown);
            const layer = dropdown.parentElement!;
            expect(getComputedStyle(layer).position).toBe('fixed');
            return { layer, rect, container };
        };

        it('centers below the trigger at its actual width by default, flips above on scroll and avoids the right edge', async () => {
            const { layer, rect, container } = await openAt(200, 100);
            expect(layer).toHaveStyle({ left: '170px', top: '146px' });

            rect.mockReturnValue(new DOMRect(500, 400, 100, 40));
            container.dispatchEvent(new Event('scroll'));
            expect(layer).toHaveStyle({ left: '440px', top: '214px' });
        });

        it('scrolls on the roomier side when neither above nor below has enough space, and lifts the max-height once the window grows', async () => {
            const { layer } = await openAt(0, 155);
            vi.stubGlobal('innerHeight', 340);
            window.dispatchEvent(new Event('resize'));
            expect(layer).toHaveStyle({ left: '0px', top: '0px', maxHeight: '149px', overflow: 'auto' });
            vi.stubGlobal('innerWidth', 120);
            vi.stubGlobal('innerHeight', 300);
            window.dispatchEvent(new Event('resize'));
            expect(layer).toHaveStyle({ maxWidth: '120px', overflow: 'auto' });
            vi.stubGlobal('innerWidth', 600);
            vi.stubGlobal('innerHeight', 800);
            window.dispatchEvent(new Event('resize'));
            expect(layer).toHaveStyle({ top: '201px', overflow: 'visible' });
        });

        it.each([
            [200, 200, 306, 130],
            [450, 200, 284, 130],
            [200, 420, 306, 234],
            [200, 10, 306, 56],
        ])('placement="side" picks a visible side and vertical position at (%i, %i)', async (x, y, left, top) => {
            const { layer } = await openAt(x, y, 'side');
            expect(layer).toHaveStyle({ left: `${left}px`, top: `${top}px` });
        });

        it('falls back directly below the trigger when neither side fits for placement="side"', async () => {
            const { layer } = await openAt(80, 100, 'side');
            vi.stubGlobal('innerWidth', 260);
            window.dispatchEvent(new Event('resize'));
            expect(layer).toHaveStyle({ top: '146px', left: '50px' });
        });
    });

    describe('a11y', () => {
        const getTrigger = () => document.querySelector(`.mk-island-select-trigger`) as HTMLElement;

        it('trigger role = combobox + aria-haspopup/listbox + aria-expanded stays in sync', async () => {
            const user = userEvent.setup();
            render(<Host />);
            const trigger = screen.getByRole('combobox');
            expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
            expect(trigger).toHaveAttribute('aria-expanded', 'false');
            await user.click(trigger);
            expect(trigger).toHaveAttribute('aria-expanded', 'true');
            expect(screen.getByRole('listbox')).toBeInTheDocument();
        });

        it('option nodes have role=option + aria-selected', async () => {
            const user = userEvent.setup();
            render(<Host initial="b" />);
            await user.click(getTrigger());
            const opts = screen.getAllByRole('option');
            expect(opts).toHaveLength(3);
            expect(opts[1]).toHaveAttribute('aria-selected', 'true');
            expect(opts[0]).toHaveAttribute('aria-selected', 'false');
        });

        it('keyboard: Enter / Space / arrow keys open the dropdown when closed', async () => {
            const user = userEvent.setup();
            render(<Host />);
            const trigger = screen.getByRole('combobox');
            trigger.focus();
            await user.keyboard('{Enter}');
            expect(trigger).toHaveAttribute('aria-expanded', 'true');
        });

        it('keyboard: ArrowDown / Up change activedescendant, Enter selects and closes', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<Host onChange={onChange} />);
            const trigger = screen.getByRole('combobox');
            trigger.focus();
            await user.keyboard('{Enter}');
            // on first open activedescendant lands on the first option
            const optsOpen = screen.getAllByRole('option');
            expect(trigger.getAttribute('aria-activedescendant')).toBe(optsOpen[0]!.id);
            await user.keyboard('{ArrowDown}');
            expect(trigger.getAttribute('aria-activedescendant')).toBe(optsOpen[1]!.id);
            await user.keyboard('{ArrowUp}');
            expect(trigger.getAttribute('aria-activedescendant')).toBe(optsOpen[0]!.id);
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledWith('a');
            expect(trigger).toHaveAttribute('aria-expanded', 'false');
        });

        it.each([false, true])('pressing Tab on the last option of the page collapses the dropdown, showSearch=%s', async (showSearch) => {
            const user = setup();
            const onSearch = vi.fn();
            render(<Select showSearch={showSearch} options={options} onSearch={onSearch} />);
            const trigger = screen.getByRole('combobox');
            await user.click(trigger);
            if (showSearch) await user.keyboard('a');
            expect(screen.getByRole('listbox').parentElement).toHaveAttribute('tabindex', '-1');
            await user.tab();
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            expect(trigger).toHaveAttribute('aria-expanded', 'false');
            if (showSearch) expect(onSearch.mock.calls).toEqual([['a'], ['']]);
        });

        it('keyboard: Escape closes the dropdown and returns focus to trigger', async () => {
            const user = userEvent.setup();
            render(<Host />);
            const trigger = screen.getByRole('combobox');
            await user.click(trigger);
            await user.keyboard('{Escape}');
            expect(trigger).toHaveAttribute('aria-expanded', 'false');
            expect(trigger).toHaveFocus();
        });

        it('aria-label passes through to trigger and listbox', async () => {
            const user = userEvent.setup();
            render(<Select options={options} value="" onChange={() => {}} aria-label="Fruit" />);
            const trigger = screen.getByRole('combobox');
            // a11y contract: once aria-label passes through to trigger, it is recognized by toHaveAccessibleName
            expect(trigger).toHaveAccessibleName('Fruit');
            await user.click(trigger);
            // a11y contract: aria-label also passes through to listbox so screen readers can read its name
            expect(screen.getByRole('listbox')).toHaveAccessibleName('Fruit');
        });
    });

    describe('allowClear', () => {
        it('renders a clear button when there is a value; clicking it fires onChange("") and onClear', async () => {
            const user = userEvent.setup();
            const calls: string[] = [];
            render(
                <Select
                    options={options}
                    value="b"
                    onChange={() => calls.push('change')}
                    onClear={() => calls.push('clear')}
                    allowClear
                />
            );
            await user.hover(screen.getByRole('combobox'));
            // mouseout simulated by user.click has no relatedTarget, so moving into a child button is misread by React as leaving the trigger.
            await user.pointer({ target: screen.getByRole('button', { name: 'Clear' }), keys: '[MouseLeft]' });
            expect(calls).toEqual(['change', 'clear']);
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        it('allowClear is off by default', async () => {
            const user = setup();
            render(<Select options={options} value="b" onChange={() => {}} />);
            await user.hover(screen.getByRole('combobox'));
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
        });

        it('does not render the clear button when the value is empty or disabled', async () => {
            const user = setup();
            const { rerender } = render(<Select options={options} value="" onChange={() => {}} allowClear />);
            await user.hover(screen.getByRole('combobox'));
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
            rerender(<Select options={options} value="b" onChange={() => {}} allowClear disabled />);
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
        });

        it('clearAriaLabel can be customized', async () => {
            const user = setup();
            render(<Select options={options} value="b" onChange={() => {}} allowClear clearAriaLabel="Clear fruit" />);
            await user.hover(screen.getByRole('combobox'));
            expect(screen.getByRole('button', { name: 'Clear fruit' })).toBeInTheDocument();
        });

        it('clear button can be triggered by keyboard Enter (not intercepted by outer key handling)', async () => {
            const user = userEvent.setup();
            const onChange = vi.fn();
            render(<Select options={options} value="b" onChange={onChange} allowClear />);
            await user.hover(screen.getByRole('combobox'));
            screen.getByRole('button', { name: 'Clear' }).focus();
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledWith('');
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        it('focus lands on trigger after clearing: the clear button unmounts as the value empties and keyboard users should not lose focus', async () => {
            const user = userEvent.setup();
            const ClearHost = () => {
                const [v, setV] = useState('b');
                return <Select options={options} value={v} onChange={setV} allowClear />;
            };
            render(<ClearHost />);
            await user.hover(screen.getByRole('combobox'));
            screen.getByRole('button', { name: 'Clear' }).focus();
            await user.keyboard('{Enter}');
            // value is cleared -> button unmounts
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
            expect(document.querySelector(`.mk-island-select-trigger`)).toHaveFocus();
        });

        it('when selected by keyboard the pointer is still over the trigger, and moving out hides the clear button even if focus remains', async () => {
            const user = setup();
            render(<Select options={options} allowClear />);
            const trigger = screen.getByRole('combobox');
            await user.click(trigger);
            await user.keyboard('{Enter}');
            expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
            await user.unhover(trigger);
            expect(trigger).toHaveFocus();
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
        });

        it.each([false, true])('hides the clear button after entering an option and only shows it again on hovering the trigger (showSearch=%s)', async (showSearch) => {
            const user = setup();
            render(<Select options={options} defaultValue="a" allowClear showSearch={showSearch} />);
            const trigger = screen.getByRole('combobox');
            const clear = () => screen.queryByRole('button', { name: 'Clear' });
            await user.click(trigger);
            expect(clear()).toBeInTheDocument();

            // options live in a Portal and unmount right after click, so we cannot rely on the option firing another mouseout event.
            const option = screen.getByRole('option', { name: 'Banana' });
            await user.hover(option);
            expect(clear()).not.toBeInTheDocument();
            await user.click(option);
            expect(trigger).toHaveFocus();
            expect(clear()).not.toBeInTheDocument();

            await user.hover(trigger);
            expect(clear()).toBeInTheDocument();
            await user.unhover(trigger);
            expect(clear()).not.toBeInTheDocument();
        });
    });

    describe('showSearch', () => {
        type SearchHostProps = {
            onChange?: (k: string) => void;
            onSearch?: (v: string) => void;
            initial?: string;
            disabled?: boolean;
            allowClear?: boolean;
            optionFilterProp?: 'key' | 'label';
            filterOption?: boolean | ((inputValue: string, option: SelectOption) => boolean);
            notFoundContent?: ReactNode;
            items?: SelectOption[];
            'aria-label'?: string;
        };

        const SearchHost = ({
            onChange,
            onSearch,
            initial = '',
            disabled,
            items = options,
            ...rest
        }: SearchHostProps) => {
            const [v, setV] = useState(initial);
            return (
                <Select
                    options={items}
                    value={v}
                    disabled={disabled}
                    showSearch
                    onSearch={onSearch}
                    onChange={(k) => {
                        setV(k);
                        onChange?.(k);
                    }}
                    {...rest}
                />
            );
        };

        const codedOptions: SelectOption[] = [
            { key: 'zh', label: 'Nederlands' },
            { key: 'en', label: 'English' },
            { key: 'ja', label: 'Deutsch' },
        ];

        const getInput = () => screen.getByRole('combobox') as HTMLInputElement;

        // open with keyboard to avoid the toggle semantics of userEvent.click (the non-collapsing input click case is covered separately)
        const openSearch = async () => {
            const user = userEvent.setup();
            getInput().focus();
            await user.keyboard('{ArrowDown}');
            return user;
        };

        // skip click: the real flow is open first, then type, and an extra click would collapse the text selected on open into a caret,
        // turning typing replaces label into appending. Clicking the input itself is covered by dedicated cases.
        const typeSearch = (user: ReturnType<typeof userEvent.setup>, text: string) =>
            user.type(getInput(), text, { skipClick: true });

        const visibleOptions = () => screen.queryAllByRole('option').map((el) => el.textContent);

        it('role=combobox sits on the input, trigger is no longer a combobox', async () => {
            render(<SearchHost aria-label="Fruit" />);
            const input = getInput();
            expect(input.tagName).toBe('INPUT');
            expect(input).toHaveAttribute('aria-haspopup', 'listbox');
            expect(input).toHaveAttribute('aria-expanded', 'false');
            expect(input).toHaveAccessibleName('Fruit');
            expect(document.querySelector(`.mk-island-select-trigger`)).not.toHaveAttribute('role');
            await openSearch();
            expect(input).toHaveAttribute('aria-expanded', 'true');
            expect(input.getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
        });

        it('input receives focus when expanded', async () => {
            render(<SearchHost />);
            await openSearch();
            expect(getInput()).toHaveFocus();
        });

        it('matches substrings of label case-insensitively by default', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'an');
            expect(visibleOptions()).toHaveLength(1);
            expect(screen.getByRole('option')).toHaveTextContent('Banana');
        });

        it('matching is case-insensitive', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'CHERRY');
            expect(visibleOptions()).toHaveLength(1);
            expect(screen.getByRole('option')).toHaveTextContent('Cherry');
        });

        it('filters by key instead when optionFilterProp="key"', async () => {
            render(<SearchHost items={codedOptions} optionFilterProp="key" />);
            const user = await openSearch();
            await typeSearch(user, 'zh');
            expect(visibleOptions()).toHaveLength(1);
            expect(screen.getByRole('option')).toHaveTextContent('Nederlands');
        });

        it('optionFilterProp defaults to label: a hit on key but not label should not be found', async () => {
            render(<SearchHost items={codedOptions} />);
            const user = await openSearch();
            await typeSearch(user, 'zh');
            expect(screen.queryByRole('option', { name: 'Nederlands' })).not.toBeInTheDocument();
            // empty state renders as an aria-disabled option so the listbox satisfies aria-required-children
            const empty = screen.getByRole('option');
            expect(empty).toHaveTextContent('No data');
            expect(empty).toHaveAttribute('aria-disabled', 'true');
        });

        it('does not filter when filterOption=false', async () => {
            render(<SearchHost filterOption={false} />);
            const user = await openSearch();
            await typeSearch(user, 'zzz');
            expect(visibleOptions()).toHaveLength(3);
        });

        it('filters by custom rules when filterOption is a function', async () => {
            render(<SearchHost filterOption={(inputValue, option) => option.key === inputValue} />);
            const user = await openSearch();
            await typeSearch(user, 'b');
            expect(visibleOptions()).toHaveLength(1);
            expect(screen.getByRole('option')).toHaveTextContent('Banana');
        });

        it('shows notFoundContent when nothing matches, defaulting to "No data"', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'zzz');
            expect(screen.getByText('No data')).toBeInTheDocument();
        });

        it('notFoundContent can be customized', async () => {
            render(<SearchHost notFoundContent={<span>Nothing matches</span>} />);
            const user = await openSearch();
            await typeSearch(user, 'zzz');
            expect(screen.getByText('Nothing matches')).toBeInTheDocument();
        });

        it('onSearch is called on every keystroke', async () => {
            const onSearch = vi.fn();
            render(<SearchHost onSearch={onSearch} />);
            const user = await openSearch();
            await typeSearch(user, 'ba');
            expect(onSearch).toHaveBeenLastCalledWith('ba');
        });

        it('keyboard navigates and selects within the filtered results', async () => {
            const onChange = vi.fn();
            render(<SearchHost onChange={onChange} />);
            const user = await openSearch();
            const input = getInput();
            await typeSearch(user, 'a');
            // 'a' matches Apple and Banana, Cherry is filtered out
            const opts = screen.getAllByRole('option');
            expect(opts).toHaveLength(2);
            expect(input.getAttribute('aria-activedescendant')).toBe(opts[0]!.id);
            await user.keyboard('{ArrowDown}');
            expect(input.getAttribute('aria-activedescendant')).toBe(opts[1]!.id);
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenCalledWith('b');
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        it('space is normal input in search mode and does not confirm selection', async () => {
            const onChange = vi.fn();
            const onSearch = vi.fn();
            render(<SearchHost onChange={onChange} onSearch={onSearch} />);
            const user = await openSearch();
            const input = getInput();
            await typeSearch(user, 'a b');
            expect(input).toHaveValue('a b');
            expect(onSearch).toHaveBeenLastCalledWith('a b');
            expect(onChange).not.toHaveBeenCalled();
        });

        it('Esc clears the search term first and closes on a second press', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'ban');
            await user.keyboard('{Escape}');
            expect(screen.getByRole('listbox')).toBeInTheDocument();
            expect(visibleOptions()).toHaveLength(3);
            await user.keyboard('{Escape}');
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        it('closes after selection and resets the search term', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'ban');
            await user.click(screen.getByRole('option'));
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            // after collapsing the input shows the selected item label again rather than keeping the search term
            expect(getInput()).toHaveValue('Banana');
        });

        it('existing text is selected on expand so typing replaces it directly', async () => {
            render(<SearchHost initial="a" />);
            const user = await openSearch();
            const input = getInput();
            expect(input).toHaveValue('Apple');
            await typeSearch(user, 'c');
            expect(input).toHaveValue('c');
            expect(screen.getByRole('option')).toHaveTextContent('Cherry');
        });

        it('when disabled no clear button renders, input is disabled and clicking does not expand', async () => {
            const user = userEvent.setup();
            render(<SearchHost initial="b" disabled allowClear />);
            expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
            expect(getInput()).toBeDisabled();
            await user.click(getInput());
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        });

        it('clicking inside the input while the dropdown is open does not collapse it (moving the caret should not lose the search term)', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            await typeSearch(user, 'ban');
            await user.click(getInput());
            expect(screen.getByRole('listbox')).toBeInTheDocument();
            expect(getInput()).toHaveValue('ban');
        });

        it('after deleting the query to empty the input stays empty without echoing label and shows all options again', async () => {
            render(<SearchHost initial="a" />);
            const user = await openSearch();
            const input = getInput();
            await typeSearch(user, 'ban');
            expect(visibleOptions()).toHaveLength(1);
            await user.clear(input);
            expect(input).toHaveValue('');
            expect(visibleOptions()).toHaveLength(3);
        });

        it('typing directly while collapsed opens and starts searching', async () => {
            render(<SearchHost />);
            const user = userEvent.setup();
            const input = getInput();
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            input.focus();
            await user.type(input, 'ban', { skipClick: true });
            expect(input).toHaveValue('ban');
            expect(screen.getByRole('option')).toHaveTextContent('Banana');
        });

        it('reports a cleared non-empty search term as onSearch("") on collapse', async () => {
            const onSearch = vi.fn();
            render(<SearchHost onSearch={onSearch} />);
            const user = await openSearch();
            await typeSearch(user, 'ban');
            await user.click(screen.getByRole('option'));
            expect(onSearch).toHaveBeenLastCalledWith('');
        });

        it('does not fire an extra onSearch on collapse when the query was already empty', async () => {
            const onSearch = vi.fn();
            const user = userEvent.setup();
            render(
                <div>
                    <SearchHost onSearch={onSearch} />
                    <button data-testid="outside">outside</button>
                </div>
            );
            getInput().focus();
            await user.keyboard('{ArrowDown}');
            await user.click(screen.getByTestId('outside'));
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            expect(onSearch).not.toHaveBeenCalled();
        });

        it('typing after selecting from search is a new query and does not edit the label into it', async () => {
            render(<SearchHost />);
            const user = await openSearch();
            const input = getInput();
            await typeSearch(user, 'ban');
            await user.keyboard('{Enter}');
            expect(input).toHaveValue('Banana');
            // the input is still focused at this point, so typing right away should start a new query
            await typeSearch(user, 'c');
            expect(input).toHaveValue('c');
            expect(screen.getByRole('option')).toHaveTextContent('Cherry');
        });

        it('focus lands on the search input after clearing', async () => {
            const user = userEvent.setup();
            const ClearSearchHost = () => {
                const [v, setV] = useState('b');
                return <Select options={options} value={v} onChange={setV} showSearch allowClear />;
            };
            render(<ClearSearchHost />);
            await user.hover(screen.getByRole('combobox'));
            screen.getByRole('button', { name: 'Clear' }).focus();
            await user.keyboard('{Enter}');
            expect(getInput()).toHaveFocus();
        });
    });
});
