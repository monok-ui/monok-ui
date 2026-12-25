import React, { useEffect, useId, type ReactNode } from 'react';
import {
  createButtonMachine,
  createDialogMachine,
  createSwitchMachine,
  type ButtonProps as CoreButtonProps,
  type DialogProps as CoreDialogProps,
  type SwitchProps as CoreSwitchProps,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectButton,
  connectDialog,
  connectSwitch,
  toReactProps,
} from '@monok-ui/dom';
import type { ColorMode, ThemePresetName } from '@monok-ui/tokens';
import { useMachine } from './use-machine.js';

export interface MonokProviderProps {
  preset?: ThemePresetName;
  mode?: ColorMode;
  children?: ReactNode;
}

export function MonokProvider({ preset = 'crisp', mode = 'light', children }: MonokProviderProps) {
  return (
    <div data-monok-theme={preset} data-monok-mode={mode}>
      {children}
    </div>
  );
}

export interface ButtonProps extends CoreButtonProps {
  children?: ReactNode;
  loadingLabel?: ReactNode;
  doneLabel?: ReactNode;
  className?: string;
}

export function Button({
  children,
  loadingLabel = '处理中…',
  doneLabel = '已完成 ✓',
  className,
  ...coreProps
}: ButtonProps) {
  const [snapshot, send] = useMachine(createButtonMachine, coreProps);
  const parts = connectButton(snapshot, send);
  const rootProps = toReactProps(parts.root);
  const labelProps = toReactProps(parts.label);

  const content =
    snapshot.status === 'loading'
      ? loadingLabel
      : snapshot.status === 'done'
        ? doneLabel
        : children;

  return (
    <button {...rootProps} className={className}>
      <span {...labelProps}>{content}</span>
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
  const parts = connectSwitch(snapshot, send, label ? { labelId } : undefined);

  return (
    <div {...toReactProps(parts.root)} className={className}>
      <button {...toReactProps(parts.track)}>
        <span {...toReactProps(parts.thumb)} />
      </button>
      {label ? <span {...toReactProps(parts.label)}>{label}</span> : null}
    </div>
  );
}

export interface DialogProps extends CoreDialogProps {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Dialog({ title, description, children, className, ...coreProps }: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const [snapshot, send] = useMachine(createDialogMachine, coreProps);

  useEffect(() => {
    return bindDialogDocumentEffects(snapshot.open, () =>
      send({ type: 'CLOSE', reason: 'escape' })
    );
  }, [snapshot.open, send]);

  if (!snapshot.open) return null;

  const parts = connectDialog(snapshot, send, {
    titleId: title ? titleId : undefined,
    descriptionId: description ? descId : undefined,
  });

  return (
    <div {...toReactProps(parts.backdrop)}>
      <div {...toReactProps(parts.content)} className={className}>
        {title ? <h2 {...toReactProps(parts.title)}>{title}</h2> : null}
        {description ? <p {...toReactProps(parts.description)}>{description}</p> : null}
        {children}
      </div>
    </div>
  );
}
