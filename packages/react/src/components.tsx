'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import {
  createAsyncActionMachine,
  createButtonBehavior,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
  type AsyncActionProps,
  type ButtonBehaviorProps,
  type DialogProps as CoreDialogProps,
  type SwitchProps as CoreSwitchProps,
  type TabItemSpec,
  type TabsProps as CoreTabsProps,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectAsyncButton,
  connectButtonBehavior,
  connectDialog,
  connectSwitch,
  connectTabs,
  getOverlayManager,
  toReactProps,
} from '@monok-ui/dom';
import type { ColorMode } from '@monok-ui/tokens';
import type {
  SolidButtonSize,
  SolidButtonVariant,
  SolidPresetName,
} from '@monok-ui/design-sculpted-solid/rn';
import { useMachine } from './use-machine.js';

export interface MonokDesignContextValue {
  design: string;
  preset: string;
  mode: ColorMode;
}

const MonokDesignContext = createContext<MonokDesignContextValue>({
  design: 'solid',
  preset: 'crisp',
  mode: 'light',
});

export function useMonokDesign(): MonokDesignContextValue {
  return useContext(MonokDesignContext);
}

export interface MonokProviderProps {
  design?: string;
  preset?: SolidPresetName | (string & {});
  mode?: ColorMode;
  className?: string;
  children?: ReactNode;
}

export function MonokProvider({
  design = 'solid',
  preset = 'crisp',
  mode = 'light',
  className,
  children,
}: MonokProviderProps) {
  const value = useMemo<MonokDesignContextValue>(
    () => ({ design, preset, mode }),
    [design, preset, mode]
  );

  return (
    <MonokDesignContext.Provider value={value}>
      <div
        data-mk-design={design}
        data-mk-preset={preset}
        data-mk-mode={mode}
        className={className}
      >
        {children}
      </div>
    </MonokDesignContext.Provider>
  );
}

export interface ButtonProps extends Omit<AsyncActionProps, 'onAction'> {
  /** Design Pack visual variant (Sculpted Solid layer, not in `@monok-ui/core`). */
  variant?: SolidButtonVariant;
  /** Design Pack visual size (Sculpted Solid layer, not in `@monok-ui/core`). */
  size?: SolidButtonSize;
  /** Duration to display the completed state before morphing back to idle (ms). */
  doneDurationMs?: number;
  /** Sync or async action callback. */
  onPress?: () => void | Promise<void>;
  /** Alias for `pending` for convenience. */
  loading?: boolean;
  children?: ReactNode;
  loadingLabel?: ReactNode;
  doneLabel?: ReactNode;
  className?: string;
}

export function Button({
  variant = 'primary',
  size = 'md',
  doneDurationMs = 1400,
  onPress,
  loading,
  pending,
  disabled,
  onComplete,
  onError,
  children,
  loadingLabel = '处理中…',
  doneLabel = '已完成 ✓',
  className,
}: ButtonProps) {
  const [snapshot, send] = useMachine(createAsyncActionMachine, {
    disabled,
    pending: pending ?? loading,
    onAction: onPress,
    onComplete,
    onError,
  });

  useEffect(() => {
    if (snapshot.status === 'completed' && doneDurationMs > 0) {
      send({ type: 'SCHEDULE_RESET', afterMs: doneDurationMs, opSeq: snapshot.activeOpSeq });
    }
  }, [snapshot.status, snapshot.activeOpSeq, doneDurationMs, send]);

  const parts = connectAsyncButton(snapshot, send);
  const rootProps = toReactProps(parts.root);
  const labelProps = toReactProps(parts.label);

  const content =
    snapshot.status === 'pending'
      ? loadingLabel
      : snapshot.status === 'completed'
        ? doneLabel
        : children;

  return (
    <button
      {...rootProps}
      data-variant={variant}
      data-size={size}
      className={className}
    >
      <span {...labelProps}>{content}</span>
    </button>
  );
}

export interface EditorialButtonProps extends ButtonBehaviorProps {
  children?: string;
  className?: string;
}

/**
 * Second Design Pack sample implementation (`Editorial`):
 * Shares `@monok/button@1` (`createButtonBehavior`) while owning a completely different
 * two-layer clipped roll-up DOM structure.
 */
export function EditorialButton({ children, className, ...behaviorProps }: EditorialButtonProps) {
  const [snapshot, send] = useMachine(createButtonBehavior, behaviorProps);
  const parts = connectButtonBehavior(snapshot, send);
  const rootProps = toReactProps(parts.root);

  return (
    <button {...rootProps} className={className}>
      <span data-scope="button" data-part="rollup-track">
        <span data-part="rollup-line">{children}</span>
        <span data-part="rollup-line" aria-hidden="true">
          {children}
        </span>
      </span>
      <span data-part="arrow" aria-hidden="true">
        ↗
      </span>
    </button>
  );
}

export interface SwitchProps extends CoreSwitchProps {
  label?: ReactNode;
  className?: string;
}

export function Switch({ label, className, ...coreProps }: SwitchProps) {
  const labelId = useId();
  const [snapshot, send] = useMachine(createSwitchMachine, coreProps);
  const parts = connectSwitch(snapshot, send, {
    labelId: label ? labelId : undefined,
    name: coreProps.name,
    value: coreProps.value,
  });

  return (
    <div {...toReactProps(parts.root)} className={className}>
      <button {...toReactProps(parts.track)}>
        <span {...toReactProps(parts.thumb)} />
      </button>
      {parts.hiddenInput ? (
        <input {...toReactProps(parts.hiddenInput)} readOnly hidden />
      ) : null}
      {label ? <span {...toReactProps(parts.label)}>{label}</span> : null}
    </div>
  );
}

export interface DialogProps extends CoreDialogProps {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  trapFocus?: boolean;
  lockScroll?: boolean;
}

export function Dialog({
  title,
  description,
  children,
  className,
  trapFocus = true,
  lockScroll = true,
  ...coreProps
}: DialogProps) {
  const layerId = useId();
  const titleId = useId();
  const descId = useId();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const designScope = useMonokDesign();
  const [snapshot, send] = useMachine(createDialogMachine, coreProps);

  useEffect(() => {
    return bindDialogDocumentEffects({
      id: layerId,
      open: snapshot.open,
      contentEl: contentRef.current,
      closeOnEscape: coreProps.closeOnEscape ?? true,
      trapFocus,
      lockScroll,
      onEscape: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
  }, [layerId, snapshot.open, coreProps.closeOnEscape, trapFocus, lockScroll, send]);

  useEffect(() => {
    if (snapshot.open && contentRef.current) {
      getOverlayManager().updateContentElement(layerId, contentRef.current);
    }
  }, [layerId, snapshot.open]);

  if (!snapshot.present) return null;

  const parts = connectDialog(snapshot, send, {
    titleId: title ? titleId : undefined,
    descriptionId: description ? descId : undefined,
  });

  const handleTransitionEnd = () => {
    if (snapshot.phase === 'entering') {
      send({ type: 'ENTER_COMPLETE', transitionId: snapshot.transitionId });
    } else if (snapshot.phase === 'exiting') {
      send({ type: 'EXIT_COMPLETE', transitionId: snapshot.transitionId });
    }
  };

  return (
    <div
      {...toReactProps(parts.backdrop)}
      data-mk-design={designScope.design}
      data-mk-preset={designScope.preset}
      data-mk-mode={designScope.mode}
    >
      <div
        ref={contentRef}
        {...toReactProps(parts.content)}
        className={className}
        onTransitionEnd={handleTransitionEnd}
      >
        {title ? <h2 {...toReactProps(parts.title)}>{title}</h2> : null}
        {description ? <p {...toReactProps(parts.description)}>{description}</p> : null}
        {children}
      </div>
    </div>
  );
}

export interface TabOption extends TabItemSpec {
  label: ReactNode;
  content: ReactNode;
}

export interface TabsProps extends Omit<CoreTabsProps, 'items'> {
  items: TabOption[];
  className?: string;
}

export function Tabs({ items, className, ...coreProps }: TabsProps) {
  const baseId = useId();
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const keyboardNavRef = useRef(false);
  const itemSpecs = useMemo(
    () => items.map(({ value, disabled }) => ({ value, disabled })),
    [items]
  );
  const [snapshot, send] = useMachine(createTabsMachine, {
    ...coreProps,
    items: itemSpecs,
  });
  const parts = connectTabs(snapshot, send, baseId);

  useEffect(() => {
    if (!keyboardNavRef.current || !snapshot.focusedValue) return;
    keyboardNavRef.current = false;
    triggerRefs.current.get(snapshot.focusedValue)?.focus();
  }, [snapshot.focusedValue]);

  return (
    <div {...toReactProps(parts.root)} className={className}>
      <div {...toReactProps(parts.list)}>
        {items.map((item) => {
          const triggerProps = toReactProps(
            parts.getTriggerProps({ value: item.value, disabled: item.disabled })
          );
          const origKeyDown = triggerProps.onKeyDown as
            | ((event: React.KeyboardEvent<HTMLButtonElement>) => void)
            | undefined;
          const origClick = triggerProps.onClick as
            | ((event: React.MouseEvent<HTMLButtonElement>) => void)
            | undefined;

          return (
            <button
              key={item.value}
              {...triggerProps}
              ref={(el) => {
                if (el) triggerRefs.current.set(item.value, el);
                else triggerRefs.current.delete(item.value);
              }}
              onClick={(event) => {
                keyboardNavRef.current = false;
                origClick?.(event);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === 'ArrowLeft' ||
                  event.key === 'ArrowRight' ||
                  event.key === 'ArrowUp' ||
                  event.key === 'ArrowDown' ||
                  event.key === 'Home' ||
                  event.key === 'End'
                ) {
                  keyboardNavRef.current = true;
                }
                origKeyDown?.(event);
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div key={item.value} {...toReactProps(parts.getPanelProps(item.value))}>
          {item.content}
        </div>
      ))}
    </div>
  );
}
