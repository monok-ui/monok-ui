'use client';

import * as React from 'react';
import {
  createMenubarMachine,
  createRangeSliderMachine,
  type MenubarProps,
  type RangeSliderProps,
  type RangeThumb,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface RangeSliderComponentProps extends RangeSliderProps {
  ariaLabel?: string;
  startLabel?: string;
  endLabel?: string;
  className?: string;
}

/**
 * Dual-thumb WAI-ARIA APG `RangeSlider` with independent tab stops,
 * `minDistance` enforcement, RTL arrow mirroring, and logical positioning.
 */
export function RangeSlider({
  ariaLabel = 'Range',
  startLabel = 'Minimum',
  endLabel = 'Maximum',
  className,
  ...machineProps
}: RangeSliderComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createRangeSliderMachine, machineProps);

  const handleKey = (thumb: RangeThumb) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isImeComposing(e.nativeEvent)) return;
    if (
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown' ||
      e.key === 'Home' ||
      e.key === 'End'
    ) {
      e.preventDefault();
      send({ type: 'KEY', thumb, key: e.key });
    }
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-scope="range-slider"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      className={className}
    >
      <div data-part="track">
        <div
          data-part="range"
          style={{
            insetInlineStart: `${snapshot.startRatio * 100}%`,
            inlineSize: `${Math.max(0, (snapshot.endRatio - snapshot.startRatio) * 100)}%`,
          }}
        />
        <div
          role="slider"
          data-part="thumb"
          data-thumb="start"
          aria-label={startLabel}
          aria-valuemin={snapshot.min}
          aria-valuemax={snapshot.end}
          aria-valuenow={snapshot.start}
          tabIndex={snapshot.disabled ? -1 : 0}
          style={{ insetInlineStart: `${snapshot.startRatio * 100}%` }}
          onFocus={() => send({ type: 'FOCUS_THUMB', thumb: 'start' })}
          onKeyDown={handleKey('start')}
        />
        <div
          role="slider"
          data-part="thumb"
          data-thumb="end"
          aria-label={endLabel}
          aria-valuemin={snapshot.start}
          aria-valuemax={snapshot.max}
          aria-valuenow={snapshot.end}
          tabIndex={snapshot.disabled ? -1 : 0}
          style={{ insetInlineStart: `${snapshot.endRatio * 100}%` }}
          onFocus={() => send({ type: 'FOCUS_THUMB', thumb: 'end' })}
          onKeyDown={handleKey('end')}
        />
      </div>
    </div>
  );
}

export interface MenubarComponentProps extends MenubarProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Persistent horizontal WAI-ARIA APG `Menubar` inspired by Base UI.
 * Handles RTL arrow wrapping, `loopFocus`, `ArrowDown` submenu open, `Escape` restore, and type-ahead.
 */
export function Menubar({
  ariaLabel = 'Application menu',
  className,
  ...machineProps
}: MenubarComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createMenubarMachine, machineProps);

  return (
    <div
      role="menubar"
      aria-label={ariaLabel}
      data-scope="menubar"
      data-part="root"
      className={className}
    >
      {machineProps.menus.map((menu) => {
        const isOpen = snapshot.openMenuId === menu.id;
        const isFocused = snapshot.focusedMenuId === menu.id;
        return (
          <div key={menu.id} data-part="menu-group">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              disabled={menu.disabled}
              tabIndex={menu.disabled ? -1 : isFocused ? 0 : -1}
              data-part="trigger"
              data-open={isOpen ? 'true' : undefined}
              onFocus={() => send({ type: 'FOCUS_MENU', menuId: menu.id })}
              onClick={() =>
                isOpen
                  ? send({ type: 'CLOSE_ALL' })
                  : send({ type: 'OPEN_MENU', menuId: menu.id })
              }
              onKeyDown={(e) => {
                if (isImeComposing(e.nativeEvent)) return;
                if (
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'Home' ||
                  e.key === 'End' ||
                  e.key === 'Escape' ||
                  e.key === 'Enter' ||
                  e.key === ' ' ||
                  (e.key.length === 1 && /\S/.test(e.key))
                ) {
                  e.preventDefault();
                  send({ type: 'KEY', key: e.key });
                }
              }}
            >
              {menu.label}
            </button>
            {isOpen ? (
              <div role="menu" data-part="popup" aria-label={menu.label}>
                {menu.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    data-part="item"
                    data-highlighted={snapshot.focusedItemId === item.id ? 'true' : undefined}
                    onClick={() =>
                      send({ type: 'SELECT_ITEM', menuId: menu.id, itemId: item.id })
                    }
                    onKeyDown={(e) => {
                      if (isImeComposing(e.nativeEvent)) return;
                      e.preventDefault();
                      send({ type: 'KEY', key: e.key });
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
