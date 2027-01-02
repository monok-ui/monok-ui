'use client';

import { isImeComposing } from '@monok-ui/dom/normalize';
import React, { useState, useRef, useEffect, useId, useCallback, useMemo } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { ChevronDownIcon, XIcon } from 'lucide-react';
import { useFloatingPanel } from './internal/use-floating-panel.js';

export type SelectOption = {
    /** Value of the option. It has to be unique. */
    key: string;
    /** Text on screen. */
    label: string;
};

/** Where the options open: below the field, or next to it. */
export type SelectPlacement = 'bottom' | 'side';

export interface SelectProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** The options to pick from. */
    options: SelectOption[];
    /** Controlled value; defaultValue / internal state is used when omitted. */
    value?: string;
    /** Called when the value changes (select, clear). */
    onChange?: (key: string) => void;
    /** Initial value for uncontrolled usage. */
    defaultValue?: string;
    /** Text shown while nothing is selected. */
    placeholder?: string;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Where the options open, if there is room: below the field (above it without), or next to it. */
    placement?: SelectPlacement;
    /** Allow clearing the current selected value in one click. */
    allowClear?: boolean;
    /** Called after clearing. */
    onClear?: () => void;
    /** Accessible label of the clear button. */
    clearAriaLabel?: string;
    /** Allow typing keywords in the trigger to filter options. */
    showSearch?: boolean;
    /** Filter rule: true matches by optionFilterProp, false does not filter, a function decides by itself. */
    filterOption?: boolean | ((inputValue: string, option: SelectOption) => boolean);
    /** Option field matched against when filterOption is true, default 'label'. */
    optionFilterProp?: 'key' | 'label';
    /** Called when the search keyword changes. */
    onSearch?: (value: string) => void;
    /** Content shown when there are no matching options. */
    notFoundContent?: React.ReactNode;
    /** Accessible label exposed to assistive technology (used when there is no visible label). */
    'aria-label'?: string;
    /** Id of an external visible label to associate with. */
    'aria-labelledby'?: string;
    /** Extra class name applied to the root node. */
    className?: string;
    /** Inline style of the root node. */
    style?: React.CSSProperties;
}

export const Select: React.FC<SelectProps> = ({
    messages,
    options,
    value,
    onChange,
    defaultValue = '',
    placeholder,
    disabled = false,
    placement = 'bottom',
    allowClear = false,
    onClear,
    clearAriaLabel,
    showSearch = false,
    filterOption = true,
    optionFilterProp = 'label',
    onSearch,
    notFoundContent,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    style,
}) => {
    const t = useMessages(messages);
    const [innerValue, setInnerValue] = useState(defaultValue);
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : innerValue;
    const [open, setOpen] = useState(false);
    const [activeKey, setActiveKey] = useState<string | null>(null);
    // null = not searching (input echoes the selected item), string = user is searching (an empty string means showing an empty query)
    const [searchValue, setSearchValue] = useState<string | null>(null);
    // Options in the portal are still React children of the outer wrapper, so hover events can only be bound to the trigger area.
    const [triggerHovered, setTriggerHovered] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const currentLabel = options.find((o) => o.key === currentValue)?.label || (placeholder ?? t.selectPlaceholder);
    // Input display when not searching: show the label if a value is selected, otherwise leave it empty so the placeholder shows
    const labelForInput = currentValue ? currentLabel : '';

    const idPrefix = `mk-island-select-${useId().replace(/:/g, '')}`;
    const listboxId = `${idPrefix}-listbox`;
    const optionId = (k: string) => `${idPrefix}-option-${k}`;
    const activeId = open && activeKey !== null ? optionId(activeKey) : undefined;

    // Keyword filtering; show all options when not searching or when the search keyword is empty
    const filteredOptions = useMemo(() => {
        if (!showSearch || !filterOption || !searchValue) return options;
        const matcher =
            typeof filterOption === 'function'
                ? filterOption
                : (inputValue: string, option: SelectOption) =>
                      option[optionFilterProp].toLowerCase().includes(inputValue.toLowerCase());
        return options.filter((option) => matcher(searchValue, option));
    }, [options, showSearch, filterOption, optionFilterProp, searchValue]);

    const closeDropdown = useCallback(() => {
        setOpen(false);
        // Notify consumers of the query being reset on close, so an external result set maintained via onSearch does not stay on the old value
        if (searchValue) onSearch?.('');
        setSearchValue(null);
    }, [searchValue, onSearch]);

    const { triggerRef, layerRef, renderPanel, onBlur } = useFloatingPanel(
        open,
        closeDropdown,
        placement === 'side' ? 'side' : 'center'
    );

    const focusTrigger = useCallback(() => {
        if (showSearch) searchRef.current?.focus();
        else triggerRef.current?.focus();
    }, [showSearch, triggerRef]);

    // When the input shows a label (just opened, or the label is filled back into the already-focused input after selection), only focus without selecting all,
    // keeping the echoed text unselected (no highlight)
    useEffect(() => {
        if (!showSearch) return;
        const input = searchRef.current;
        if (!input) return;
        if (searchValue !== null) {
            if (open) input.focus();
            return;
        }
        if (open) {
            input.focus();
        }
    }, [open, showSearch, searchValue, currentValue]);

    // Clear the highlight on close; on open or when filtered results change, move the highlight to the currently selected item or the first visible item
    useEffect(() => {
        if (!open) {
            setActiveKey(null);
            return;
        }
        setActiveKey((prev) => {
            if (filteredOptions.some((o) => o.key === prev)) return prev;
            return filteredOptions.find((o) => o.key === currentValue)?.key ?? filteredOptions[0]?.key ?? null;
        });
    }, [open, currentValue, filteredOptions]);

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer || !activeId || layer.scrollHeight <= layer.clientHeight) return;
        const option = document.getElementById(activeId);
        option?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [activeId, layerRef, filteredOptions]);

    const handleSelect = useCallback(
        (key: string) => {
            if (!isControlled) setInnerValue(key);
            onChange?.(key);
            closeDropdown();
            focusTrigger();
        },
        [isControlled, onChange, closeDropdown, focusTrigger]
    );

    const moveActive = (delta: 1 | -1) => {
        if (!filteredOptions.length) return;
        const idx = filteredOptions.findIndex((o) => o.key === activeKey);
        const nextIdx =
            idx < 0
                ? delta === 1
                    ? 0
                    : filteredOptions.length - 1
                : (idx + delta + filteredOptions.length) % filteredOptions.length;
        setActiveKey(filteredOptions[nextIdx]!.key);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled || isImeComposing(e)) return;
        // When tabbing from the last item on the page to the browser toolbar, the blur relatedTarget may be null.
        if (open && e.key === 'Tab') {
            closeDropdown();
            return;
        }
        // Child buttons keep their native Enter/Space behavior, while Escape is still handled by the dropdown when open
        const fromControl = e.target === triggerRef.current || e.target === searchRef.current;
        if (!fromControl && !(open && e.key === 'Escape')) return;
        const { key } = e;
        if (!open) {
            if (key === 'Enter' || key === ' ' || key === 'ArrowDown' || key === 'ArrowUp') {
                e.preventDefault();
                setOpen(true);
            }
            return;
        }
        if (key === 'Escape') {
            e.preventDefault();
            // When there is a search keyword, clear the keyword first and close only on a second press
            if (showSearch && searchValue) {
                setSearchValue(null);
                onSearch?.('');
                return;
            }
            closeDropdown();
            focusTrigger();
        } else if (key === 'ArrowDown') {
            e.preventDefault();
            moveActive(1);
        } else if (key === 'ArrowUp') {
            e.preventDefault();
            moveActive(-1);
        } else if (key === 'Home') {
            e.preventDefault();
            if (filteredOptions[0]) setActiveKey(filteredOptions[0].key);
        } else if (key === 'End') {
            e.preventDefault();
            if (filteredOptions.length) setActiveKey(filteredOptions[filteredOptions.length - 1]!.key);
        } else if (key === 'Enter' || (key === ' ' && !showSearch)) {
            // Space is normal input in search mode, and is treated as confirm only in non-search mode
            e.preventDefault();
            if (activeKey && filteredOptions.some((o) => o.key === activeKey)) handleSelect(activeKey);
        }
    };

    const showClear = allowClear && Boolean(currentValue) && !disabled && triggerHovered;

    const comboboxA11y: React.AriaAttributes = {
        'aria-haspopup': 'listbox',
        'aria-expanded': open,
        'aria-controls': open ? listboxId : undefined,
        'aria-activedescendant': activeId,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
    };

    return (
        <div
            className={['mk-island mk-island-select-wrapper', disabled && 'mk-island-select-disabled', className].filter(Boolean).join(' ')}
            style={style}
            onKeyDown={handleKeyDown}
            onBlur={onBlur}
        >
            <div
                ref={triggerRef}
                className={`mk-island-select-trigger ${open ? 'mk-island-select-open' : ''}`}
                onMouseEnter={() => setTriggerHovered(true)}
                onMouseLeave={() => setTriggerHovered(false)}
                onClick={(e) => {
                    if (disabled) return;
                    // Clicking inside the search box is only to move the cursor and should not collapse the already-open dropdown
                    if (e.target === searchRef.current && open) return;
                    if (open) closeDropdown();
                    else setOpen(true);
                }}
                role={showSearch ? undefined : 'combobox'}
                tabIndex={showSearch || disabled ? undefined : 0}
                aria-disabled={showSearch ? undefined : disabled || undefined}
                {...(showSearch ? {} : comboboxA11y)}
            >
                {showSearch ? (
                    <input
                        ref={searchRef}
                        className="mk-island-select-search-input"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-disabled={disabled || undefined}
                        {...comboboxA11y}
                        value={open ? (searchValue ?? labelForInput) : labelForInput}
                        placeholder={placeholder ?? t.selectPlaceholder}
                        disabled={disabled}
                        autoComplete="off"
                        onChange={(e) => {
                            const next = e.target.value;
                            // When the input currently shows the selected label (with no search keyword yet), input should act as a new query,
                            // removing the label prefix instead of appending after the label
                            const editingLabel =
                                searchValue === null &&
                                Boolean(currentValue) &&
                                labelForInput !== '' &&
                                next.startsWith(labelForInput);
                            const query = editingLabel ? next.slice(labelForInput.length) : next;
                            setSearchValue(query);
                            onSearch?.(query);
                            // The first character typed while closed starts searching immediately
                            if (!open) setOpen(true);
                        }}
                    />
                ) : (
                    <span className={currentValue ? 'mk-island-select-value' : 'mk-island-select-placeholder'}>{currentLabel}</span>
                )}
                {showClear && (
                    <button
                        type="button"
                        className="mk-island-select-clear"
                        aria-label={clearAriaLabel ?? t.clear}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!isControlled) setInnerValue('');
                            onChange?.('');
                            onClear?.();
                            // After the value is cleared the button itself unmounts, so hand focus to the trigger to keep keyboard users from losing focus
                            focusTrigger();
                        }}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                        <XIcon color="var(--mk-island-icon-color)" size={14} />
                    </button>
                )}
                <span className="mk-island-select-arrow" aria-hidden>
                    <ChevronDownIcon size={14} strokeWidth={2.5} aria-hidden />
                </span>
            </div>
            {renderPanel?.(
                <div
                    className="mk-island-select-dropdown"
                    onMouseDown={(e) => e.preventDefault()}
                    role="listbox"
                    id={listboxId}
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                >
                    {/* listbox must contain option (aria-required-children), so the empty state is rendered as a disabled option */}
                    {filteredOptions.length === 0 ? (
                        <div className="mk-island-select-not-found" role="option" aria-disabled="true" aria-selected="false">
                            {notFoundContent ?? t.noData}
                        </div>
                    ) : (
                        filteredOptions.map((option) => {
                            const selected = currentValue === option.key;
                            return (
                                <div
                                    key={option.key}
                                    id={optionId(option.key)}
                                    role="option"
                                    aria-selected={selected}
                                    className={`mk-island-select-option ${selected ? 'mk-island-select-active' : ''}`}
                                    onClick={() => handleSelect(option.key)}
                                    onMouseMove={() => setActiveKey(option.key)}
                                >
                                    <span className="mk-island-select-option-dot" aria-hidden />
                                    {option.label}
                                    {selected && <div className="mk-island-select-pill-bar" />}
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

Select.displayName = 'Select';
