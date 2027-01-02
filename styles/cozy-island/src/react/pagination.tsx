'use client';

import React, { useCallback, useId, useState } from 'react';
import { isImeComposing } from '@monok-ui/dom/normalize';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { useFloatingPanel } from './internal/use-floating-panel.js';

export type PaginationVariant = 'orange' | 'teal';

export interface PaginationProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Total number of items. */
    total: number;
    /** Controlled current page. */
    current?: number;
    /** Default current page. */
    defaultCurrent?: number;
    /** Controlled page size. */
    pageSize?: number;
    /** Default page size. */
    defaultPageSize?: number;
    /** Called when the page or page size changes. */
    onChange?: (page: number, pageSize: number) => void;
    /** Called when the page size changes. */
    onShowSizeChange?: (current: number, size: number) => void;
    /** Whether to show the page size changer. */
    showSizeChanger?: boolean;
    /** Options for items per page. */
    pageSizeOptions?: number[];
    /** Whether to show the quick jump input. */
    showQuickJumper?: boolean;
    /** Whether to show the total item count. */
    showTotal?: boolean;
    /** Whether it is disabled. */
    disabled?: boolean;
    /** Color scheme: `orange` (amber orange, matching DatePicker range selection, default) or `teal`. */
    variant?: PaginationVariant;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

type PageItem = number | 'ellipsis-left' | 'ellipsis-right';

/** Builds the page number sequence: first and last pages, neighbors around the current page, and ellipses. */
const getPageItems = (current: number, pageCount: number): PageItem[] => {
    if (pageCount <= 7) {
        return Array.from({ length: pageCount }, (_, i) => i + 1);
    }
    const items: PageItem[] = [1];
    if (current > 3) items.push('ellipsis-left');
    const start = Math.max(2, current - 1);
    const end = Math.min(pageCount - 1, current + 1);
    for (let i = start; i <= end; i += 1) items.push(i);
    if (current < pageCount - 2) items.push('ellipsis-right');
    items.push(pageCount);
    return items;
};

const ChevronLeft = () => (
    <ChevronLeftIcon size={16} strokeWidth={3} aria-hidden />
);

const ChevronRight = () => (
    <ChevronRightIcon size={16} strokeWidth={3} aria-hidden />
);

const CaretDown = () => (
    <ChevronDownIcon size={12} strokeWidth={4} aria-hidden />
);

const SizeChanger: React.FC<{
    value: number;
    options: number[];
    disabled?: boolean;
    onChange: (size: number) => void;
    t: Messages;
}> = ({ value, options, disabled, onChange, t }) => {
    // The option the keys and the pointer are at; null while closed.
    const [active, setActive] = useState<number | null>(null);
    const open = active !== null;
    const listId = useId();
    const close = useCallback(() => setActive(null), []);
    const { triggerRef, renderPanel, onBlur } = useFloatingPanel(open, close, 'above');

    const show = () => setActive(Math.max(0, options.indexOf(value)));
    const pick = (size: number | undefined) => {
        close();
        if (size !== undefined && size !== value) onChange(size);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (isImeComposing(e)) return;
        const { key } = e;
        const last = options.length - 1;
        if (!open) {
            if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
            show();
        } else if (key === 'Escape') close();
        else if (key === 'ArrowDown') setActive(Math.min(last, active + 1));
        else if (key === 'ArrowUp') setActive(Math.max(0, active - 1));
        else if (key === 'Home') setActive(0);
        else if (key === 'End') setActive(last);
        else return;
        e.preventDefault();
    };

    return (
        <div className="mk-island-pagination-size-changer" ref={triggerRef} onBlur={onBlur}>
            <button
                type="button"
                role="combobox"
                className={['mk-island-pagination-size-trigger', open && 'mk-island-pagination-size-trigger-open'].filter(Boolean).join(' ')}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={open ? `${listId}-${active}` : undefined}
                // The name has to include the text on screen. A comma rather than parentheses: axe takes those for a mismatch.
                aria-label={`${t.choosePageSize}, ${t.perPage(value)}`}
                onKeyDown={handleKeyDown}
                // Enter and Space click the button too, without a press: they take the option they are at.
                onClick={(e) => (!open ? show() : e.detail === 0 ? pick(options[active]) : close())}
            >
                <bdi>{t.perPage(value)}</bdi>
                <span className="mk-island-pagination-caret">
                    <CaretDown />
                </span>
            </button>
            {renderPanel?.(
                <ul
                    id={listId}
                    className="mk-island-pagination-size-list"
                    role="listbox"
                    aria-label={t.choosePageSize}
                    // The focus stays on the button.
                    onMouseDown={(e) => e.preventDefault()}
                >
                    {options.map((option, index) => (
                        <li
                            key={option}
                            id={`${listId}-${index}`}
                            role="option"
                            aria-selected={option === value}
                            className={[
                                'mk-island-pagination-size-option',
                                option === value && 'mk-island-pagination-size-option-active',
                                index === active && 'mk-island-pagination-size-option-at',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            onMouseMove={() => setActive(index)}
                            onClick={() => pick(option)}
                        >
                            <bdi>{t.perPage(option)}</bdi>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

/** Quick jump input: jumps to the entered page on Enter or blur. */
const QuickJumper: React.FC<{ disabled?: boolean; onJump: (page: number) => void; t: Messages }> = ({ disabled, onJump, t }) => {
    const [text, setText] = useState('');

    const jump = () => {
        const page = parseInt(text, 10);
        setText('');
        if (!Number.isNaN(page)) onJump(page);
    };

    return (
        <span className="mk-island-pagination-jumper">
            {t.goTo}
            <input
                className="mk-island-pagination-jumper-input"
                value={text}
                disabled={disabled}
                inputMode="numeric"
                aria-label={t.goTo}
                onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ''))}
                onKeyDown={(e) => {
                    if (e.key !== 'Enter' || isImeComposing(e)) return;
                    e.preventDefault();
                    jump();
                }}
                onBlur={jump}
            />
        </span>
    );
};

export const Pagination: React.FC<PaginationProps> = ({
    messages,
    total,
    current,
    defaultCurrent = 1,
    pageSize: pageSizeProp,
    defaultPageSize = 10,
    onChange,
    onShowSizeChange,
    showSizeChanger = false,
    pageSizeOptions,
    showQuickJumper = false,
    showTotal = false,
    disabled = false,
    variant = 'orange',
    className,
    style,
}) => {
    const t = useMessages(messages);
    const [innerPage, setInnerPage] = useState(defaultCurrent);
    const [innerPageSize, setInnerPageSize] = useState(defaultPageSize);

    const pageSize = pageSizeProp ?? innerPageSize;
    const pageCount = Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
    const page = Math.min(current ?? innerPage, pageCount);
    const items = getPageItems(page, pageCount);

    const changePage = (next: number) => {
        const target = Math.min(Math.max(1, next), pageCount);
        if (target === page) return;
        if (current === undefined) setInnerPage(target);
        onChange?.(target, pageSize);
    };

    const changePageSize = (size: number) => {
        const nextPageCount = Math.max(1, Math.ceil(Math.max(0, total) / size));
        const targetPage = Math.min(page, nextPageCount);
        if (pageSizeProp === undefined) setInnerPageSize(size);
        if (current === undefined) setInnerPage(targetPage);
        onShowSizeChange?.(targetPage, size);
        if (targetPage !== page || size !== pageSize) onChange?.(targetPage, size);
    };

    const rootCls = ['mk-island mk-island-pagination', `mk-island-pagination-${variant}`, disabled && 'mk-island-pagination-disabled', className]
        .filter(Boolean)
        .join(' ');

    return (
        <nav className={rootCls} style={style} aria-label={t.pagination}>
            {showTotal && <bdi className="mk-island-pagination-total">{t.total(total)}</bdi>}
            <button
                type="button"
                className="mk-island-pagination-item"
                disabled={disabled || page <= 1}
                aria-label={t.previousPage}
                onClick={() => changePage(page - 1)}
            >
                <ChevronLeft />
            </button>
            {items.map((item) =>
                typeof item === 'number' ? (
                    <button
                        key={item}
                        type="button"
                        className={['mk-island-pagination-item', item === page && 'mk-island-pagination-active'].filter(Boolean).join(' ')}
                        disabled={disabled}
                        aria-current={item === page ? 'page' : undefined}
                        onClick={() => changePage(item)}
                    >
                        {item}
                    </button>
                ) : (
                    <span key={item} className="mk-island-pagination-ellipsis" aria-hidden="true">
                        ···
                    </span>
                )
            )}
            <button
                type="button"
                className="mk-island-pagination-item"
                disabled={disabled || page >= pageCount}
                aria-label={t.nextPage}
                onClick={() => changePage(page + 1)}
            >
                <ChevronRight />
            </button>
            {showSizeChanger && (
                <SizeChanger
                    value={pageSize}
                    options={pageSizeOptions ?? [10, 20, 50, 100]}
                    disabled={disabled}
                    onChange={changePageSize}
                    t={t}
                />
            )}
            {showQuickJumper && <QuickJumper disabled={disabled} onJump={changePage} t={t} />}
        </nav>
    );
};

Pagination.displayName = 'Pagination';
