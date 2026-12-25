'use client';

import * as React from 'react';
import {
  computeMeterState,
  createReorderMachine,
  createToolbarMachine,
  createTranslator,
  type MeterInput,
  type MonokMessages,
  type MonokTranslator,
  type ReorderItemSpec,
  type ReorderMoveDetails,
  type ToolbarItemSpec,
  type ToolbarOrientation,
  type ToolbarToggleMode,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

const DEFAULT_TRANSLATOR = createTranslator('en-US');

const MonokI18nContext = React.createContext<MonokTranslator>(DEFAULT_TRANSLATOR);

export interface MonokI18nProviderProps {
  locale?: string;
  messages?: Partial<MonokMessages>;
  children: React.ReactNode;
}

/**
 * Lightweight zero-dependency i18n & RTL direction provider modeled after
 * React Aria `I18nProvider` and Base UI `DirectionProvider`.
 */
export function MonokI18nProvider({
  locale = 'en-US',
  messages,
  children,
}: MonokI18nProviderProps): React.ReactElement {
  const translator = React.useMemo(
    () => createTranslator(locale, messages),
    [locale, messages]
  );
  return React.createElement(MonokI18nContext.Provider, { value: translator }, children);
}

export function useMonokI18n(): MonokTranslator {
  return React.useContext(MonokI18nContext);
}

export interface MeterProps extends MeterInput {
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Accessible scalar gauge (`role="meter"`) following WHATWG HTML `<meter>`
 * optimum/low/high threshold semantics (strictly non-chart).
 */
export function Meter({
  value,
  min,
  max,
  low,
  high,
  optimum,
  label,
  className,
  style,
}: MeterProps): React.ReactElement {
  const { t } = useMonokI18n();
  const state = computeMeterState({ value, min, max, low, high, optimum });
  const statusLabel =
    state.status === 'optimum'
      ? t('meterOptimum')
      : state.value < state.low
        ? t('meterLow')
        : state.value > state.high
          ? t('meterHigh')
          : t('meterLow');

  return (
    <div
      role="meter"
      data-scope="meter"
      data-part="root"
      data-status={state.status}
      aria-label={label}
      aria-valuemin={state.min}
      aria-valuemax={state.max}
      aria-valuenow={state.value}
      aria-valuetext={`${state.percent}% (${statusLabel})`}
      className={className}
      style={style}
    >
      <div
        data-part="track"
        style={{
          inlineSize: '100%',
          blockSize: 8,
          borderRadius: 999,
          overflow: 'hidden',
          background: 'var(--mk-solid-surface-muted, rgba(15, 23, 42, 0.12))',
        }}
      >
        <div
          data-part="indicator"
          data-status={state.status}
          style={{
            inlineSize: `${state.percent}%`,
            blockSize: '100%',
            borderRadius: 999,
            background:
              state.status === 'optimum'
                ? 'var(--mk-solid-success, #16a34a)'
                : state.status === 'suboptimum'
                  ? 'var(--mk-solid-warning, #d97706)'
                  : 'var(--mk-solid-danger, #dc2626)',
          }}
        />
      </div>
    </div>
  );
}

export interface ToolbarActionItem extends ToolbarItemSpec {
  label: string;
}

export interface ToolbarProps {
  items: readonly ToolbarActionItem[];
  orientation?: ToolbarOrientation;
  direction?: 'ltr' | 'rtl';
  loop?: boolean;
  toggleMode?: ToolbarToggleMode;
  defaultPressedIds?: readonly string[];
  ariaLabel?: string;
  className?: string;
  onAction?: (id: string) => void;
  onPressedChange?: (pressedIds: string[]) => void;
}

/**
 * WAI-ARIA APG single-tab-stop Toolbar / ToggleGroup with roving tabindex
 * and RTL-aware horizontal arrow key mirroring.
 */
export function Toolbar({
  items,
  orientation = 'horizontal',
  direction,
  loop = true,
  toggleMode = 'none',
  defaultPressedIds,
  ariaLabel,
  className,
  onAction,
  onPressedChange,
}: ToolbarProps): React.ReactElement {
  const i18n = useMonokI18n();
  const resolvedDirection = direction ?? i18n.direction;
  const labelMap = React.useMemo(
    () => new Map(items.map((item) => [item.id, item.label])),
    [items]
  );

  const [snapshot, send] = useMachine(createToolbarMachine, {
    items,
    orientation,
    direction: resolvedDirection,
    loop,
    toggleMode,
    defaultPressedIds,
    onPressedChange,
  });

  const btnRefs = React.useRef(new Map<string, HTMLButtonElement | null>());
  const navigatedRef = React.useRef(false);

  React.useEffect(() => {
    if (!navigatedRef.current || !snapshot.focusedId) return;
    navigatedRef.current = false;
    btnRefs.current.get(snapshot.focusedId)?.focus();
  }, [snapshot.focusedId]);

  return (
    <div
      role="toolbar"
      data-scope="toolbar"
      data-part="root"
      data-orientation={snapshot.orientation}
      dir={snapshot.direction}
      aria-orientation={snapshot.orientation}
      aria-label={ariaLabel ?? i18n.t('toolbarLabel')}
      className={className}
      style={{
        display: 'inline-flex',
        flexDirection: snapshot.orientation === 'vertical' ? 'column' : 'row',
        gap: 6,
      }}
    >
      {snapshot.items.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            btnRefs.current.set(item.id, el);
          }}
          type="button"
          data-part="item"
          data-pressed={toggleMode !== 'none' && item.pressed ? 'true' : undefined}
          disabled={item.disabled}
          tabIndex={item.tabIndex}
          aria-pressed={toggleMode !== 'none' ? item.pressed : undefined}
          onFocus={() => send({ type: 'FOCUS', id: item.id })}
          onClick={() => {
            if (toggleMode !== 'none') {
              send({ type: 'TOGGLE', id: item.id });
            }
            onAction?.(item.id);
          }}
          onKeyDown={(e) => {
            if (isImeComposing(e.nativeEvent)) return;
            if (
              e.key === 'ArrowRight' ||
              e.key === 'ArrowLeft' ||
              e.key === 'ArrowUp' ||
              e.key === 'ArrowDown' ||
              e.key === 'Home' ||
              e.key === 'End'
            ) {
              e.preventDefault();
              navigatedRef.current = true;
              send({ type: 'KEY', key: e.key });
            }
          }}
        >
          {labelMap.get(item.id) ?? item.id}
        </button>
      ))}
    </div>
  );
}

export interface ReorderableListProps {
  items: readonly ReorderItemSpec[];
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  onReorder?: (orderedIds: string[], details: ReorderMoveDetails) => void;
}

/**
 * WCAG 2.5.7 compliant reorderable list providing BOTH keyboard
 * (`Space`/`Enter` pick up, Arrows move, `Space`/`Enter` drop, `Escape` cancel)
 * AND single-pointer Move Up / Move Down buttons with polite live announcements.
 */
export function ReorderableList({
  items,
  disabled = false,
  ariaLabel = 'Reorderable list',
  className,
  onReorder,
}: ReorderableListProps): React.ReactElement {
  const { messages, t } = useMonokI18n();
  const instructionsId = React.useId();

  const [snapshot, send] = useMachine(createReorderMachine, {
    items,
    disabled,
    messages,
    onReorder,
  });

  return (
    <div data-scope="reorder-list" data-part="root" className={className}>
      <p
        id={instructionsId}
        style={{
          position: 'absolute',
          inlineSize: 1,
          blockSize: 1,
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {t('reorderInstructions')}
      </p>
      <ul
        aria-label={ariaLabel}
        style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}
      >
        {snapshot.items.map((item) => (
          <li
            key={item.id}
            data-part="item"
            data-active={item.isActive ? 'true' : undefined}
            data-disabled={item.disabled ? 'true' : undefined}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <button
              type="button"
              data-part="handle"
              disabled={item.disabled}
              aria-pressed={item.isActive}
              aria-describedby={instructionsId}
              style={{ flex: 1, textAlign: 'start' }}
              onClick={() =>
                send(item.isActive ? { type: 'DROP' } : { type: 'PICK_UP', id: item.id })
              }
              onKeyDown={(e) => {
                if (isImeComposing(e.nativeEvent)) return;
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  send(item.isActive ? { type: 'DROP' } : { type: 'PICK_UP', id: item.id });
                } else if (item.isActive && e.key === 'ArrowUp') {
                  e.preventDefault();
                  send({ type: 'MOVE_PREV' });
                } else if (item.isActive && e.key === 'ArrowDown') {
                  e.preventDefault();
                  send({ type: 'MOVE_NEXT' });
                } else if (item.isActive && e.key === 'Escape') {
                  e.preventDefault();
                  send({ type: 'CANCEL' });
                }
              }}
            >
              {item.label}
            </button>
            <button
              type="button"
              data-part="move-up"
              disabled={!item.canMoveUp}
              aria-label={`${t('moveUp')}: ${item.label}`}
              onClick={() => send({ type: 'MOVE_ITEM', id: item.id, delta: -1 })}
            >
              ↑
            </button>
            <button
              type="button"
              data-part="move-down"
              disabled={!item.canMoveDown}
              aria-label={`${t('moveDown')}: ${item.label}`}
              onClick={() => send({ type: 'MOVE_ITEM', id: item.id, delta: 1 })}
            >
              ↓
            </button>
          </li>
        ))}
      </ul>
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-part="announcer"
        style={{
          position: 'absolute',
          inlineSize: 1,
          blockSize: 1,
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {snapshot.announcement}
      </div>
    </div>
  );
}
