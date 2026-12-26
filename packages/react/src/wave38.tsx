'use client';

import * as React from 'react';
import {
  createAngleSliderMachine,
  createGridListMachine,
  type AngleSliderProps,
  type GridListProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface AngleSliderComponentProps extends AngleSliderProps {
  label?: string;
  className?: string;
}

/**
 * Ark UI-inspired circular `AngleSlider` dial with clockwise 12-o'clock pointer math,
 * modular wrap/clamp bounds, and `--mk-angle` CSS variable contract.
 */
export function AngleSlider({
  label = 'Angle',
  className,
  ...machineProps
}: AngleSliderComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createAngleSliderMachine, machineProps);

  return (
    <div
      data-scope="angle-slider"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      style={{ '--mk-angle': snapshot.angleCss } as React.CSSProperties}
      className={className}
    >
      <div data-part="label">{label}</div>
      <div data-part="control">
        <div
          role="slider"
          tabIndex={snapshot.disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={snapshot.min}
          aria-valuemax={snapshot.max}
          aria-valuenow={snapshot.value}
          aria-valuetext={`${snapshot.value}°`}
          aria-disabled={snapshot.disabled || undefined}
          aria-readonly={snapshot.readOnly || undefined}
          data-part="thumb"
          onKeyDown={(e) => {
            if (e.nativeEvent?.isComposing || e.keyCode === 229) return;
            if (
              ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(
                e.key
              )
            ) {
              e.preventDefault();
              send({ type: 'KEY_DOWN', key: e.key, shiftKey: e.shiftKey });
            }
          }}
        />
      </div>
      <output data-part="value">{snapshot.value}°</output>
    </div>
  );
}

export interface GridListComponentProps extends GridListProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * React Aria-inspired `GridList` supporting single/multiple selection, Shift+Arrow range,
 * Ctrl/Cmd+A, inner-focus row navigation, and wrap-around typeahead.
 */
export function GridList({
  ariaLabel = 'Items',
  className,
  ...machineProps
}: GridListComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createGridListMachine, machineProps);

  return (
    <div
      role="grid"
      aria-label={ariaLabel}
      aria-multiselectable={snapshot.selectionMode === 'multiple' ? true : undefined}
      data-scope="grid-list"
      data-part="root"
      className={className}
    >
      {snapshot.items.map((item) => {
        const selected = snapshot.selectedIds.includes(item.id);
        const focused = snapshot.focusedId === item.id;
        return (
          <div
            key={item.id}
            role="row"
            tabIndex={item.disabled || snapshot.disabled ? -1 : focused ? 0 : -1}
            aria-selected={snapshot.selectionMode === 'none' ? undefined : selected}
            aria-disabled={item.disabled || snapshot.disabled || undefined}
            data-part="item"
            data-focused={focused ? 'true' : undefined}
            data-selected={selected ? 'true' : undefined}
            data-inner-focus={focused && snapshot.innerFocusActive ? 'true' : undefined}
            onClick={() => {
              send({ type: 'FOCUS_ITEM', id: item.id });
              send({ type: 'TOGGLE_SELECT', id: item.id });
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent?.isComposing || e.keyCode === 229) return;
              if (
                ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' ', 'Enter', 'Escape'].includes(
                  e.key
                ) ||
                ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a')
              ) {
                e.preventDefault();
              }
              send({
                type: 'KEY_DOWN',
                key: e.key,
                shiftKey: e.shiftKey,
                ctrlKey: e.ctrlKey,
                metaKey: e.metaKey,
              });
            }}
          >
            <div role="gridcell" data-part="cell">
              {item.textValue}
            </div>
          </div>
        );
      })}
    </div>
  );
}
