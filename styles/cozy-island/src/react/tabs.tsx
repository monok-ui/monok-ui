'use client';

import { logicalKey } from './internal/logical-key.js';
import React, { useState, useId, useRef, useCallback } from 'react';
import { CircleIcon } from 'lucide-react';

export interface TabItem {
    /** Identifies the tab. It has to be unique. */
    key: string;
    /** Content of the tab itself. */
    label: React.ReactNode;
    /** Content of its panel. */
    children: React.ReactNode;
}

export interface TabsProps {
    /** The tabs and their panels. */
    items: TabItem[];
    /** Key of the tab that is open at first. Defaults to the first tab. */
    defaultActiveKey?: string;
    /** Key of the open tab (controlled). */
    activeKey?: string;
    /** Called with the key of the tab that was chosen. */
    onChange?: (key: string) => void;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
    /** Whether the open tab has a shadow. */
    shadow?: boolean;
    /** Accessible label for the tablist when there is no visible title. */
    'aria-label'?: string;
}

export const Tabs: React.FC<TabsProps> = ({
    items,
    defaultActiveKey,
    activeKey,
    onChange,
    className,
    style,
    shadow = true,
    'aria-label': ariaLabel,
}) => {
    const [internalActiveKey, setInternalActiveKey] = useState(defaultActiveKey ?? items[0]?.key);

    const activeItem =
        items.find((item) => item.key === (activeKey ?? internalActiveKey)) ??
        (activeKey === undefined ? items[0] : undefined);
    const currentActiveKey = activeItem?.key;

    // Stable id prefix for each tab in the tablist, used for two-way aria-controls / aria-labelledby association
    const idPrefix = `mk-island-tabs-${useId().replace(/:/g, '')}`;
    const tabId = (k: string) => `${idPrefix}-tab-${k}`;
    const panelId = (k: string) => `${idPrefix}-panel-${k}`;

    const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

    const handleTabClick = useCallback(
        (key: string) => {
            if (activeKey === undefined) {
                setInternalActiveKey(key);
            }
            onChange?.(key);
        },
        [activeKey, onChange]
    );

    const focusTab = (key: string) => {
        tabRefs.current.get(key)?.focus();
    };

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLDivElement>) => {
            const key = logicalKey(e);
            if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') {
                return;
            }
            e.preventDefault();
            const idx = items.findIndex((i) => i.key === currentActiveKey);
            if (idx < 0) return;
            let nextIdx = idx;
            if (key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
            else if (key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
            else if (key === 'Home') nextIdx = 0;
            else if (key === 'End') nextIdx = items.length - 1;
            const nextKey = items[nextIdx]!.key;
            handleTabClick(nextKey);
            focusTab(nextKey);
        },
        [items, currentActiveKey, handleTabClick]
    );

    const cls = ['mk-island mk-island-tabs', className].filter(Boolean).join(' ');

    return (
        <div className={cls} style={style}>
            <div
                className="mk-island-tabs-tab-list"
                role="tablist"
                aria-label={ariaLabel}
                aria-orientation="horizontal"
                onKeyDown={handleKeyDown}
            >
                {items.map((item) => {
                    const isActive = item.key === currentActiveKey;
                    return (
                        <button
                            key={item.key}
                            ref={(el) => {
                                if (el) tabRefs.current.set(item.key, el);
                                else tabRefs.current.delete(item.key);
                            }}
                            id={tabId(item.key)}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-controls={panelId(item.key)}
                            tabIndex={isActive ? 0 : -1}
                            className={`mk-island-tabs-tab-item ${isActive ? 'mk-island-tabs-active' : ''} ${isActive && shadow ? 'mk-island-tabs-active-shadow' : ''}`}
                            onClick={() => handleTabClick(item.key)}
                        >
                            <span className="mk-island-tabs-tab-icon" aria-hidden>
                                <CircleIcon size={6} strokeWidth={4} fill={isActive ? 'currentColor' : 'none'} />
                            </span>
                            <span className="mk-island-tabs-tab-label">{item.label}</span>
                        </button>
                    );
                })}
            </div>
            <div
                className="mk-island-tabs-tab-content"
                role="tabpanel"
                id={activeItem ? panelId(activeItem.key) : undefined}
                aria-labelledby={activeItem ? tabId(activeItem.key) : undefined}
                tabIndex={0}
            >
                <div className="mk-island-tabs-tab-content-inner">{activeItem?.children}</div>
            </div>
        </div>
    );
};

Tabs.displayName = 'Tabs';
