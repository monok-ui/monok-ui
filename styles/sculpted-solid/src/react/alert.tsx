'use client';

import * as React from 'react';
import { connectAlert, type AlertTone } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { CloseIcon, DangerIcon, InfoIcon, SuccessIcon, WarningIcon } from './icons.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export type { AlertTone };

const TONE_ICON: Record<AlertTone, () => React.ReactElement> = {
  info: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  danger: DangerIcon,
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Severity tone that selects the icon, colors, and ARIA role. */
  tone?: AlertTone;
  /** Short headline for the message. */
  title?: React.ReactNode;
  /** Optional action control rendered beside the message. */
  action?: React.ReactNode;
  /** Shows a close button when true, or automatically when `onClose` is set. */
  closable?: boolean;
  /** Accessible name for the close button. Defaults to the built-in close label. */
  closeLabel?: string;
  /** Controlled open state. Leave unset to dismiss locally. */
  open?: boolean;
  /** Called when the user clicks the close button. */
  onClose?: () => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'info',
    title,
    action,
    closable,
    closeLabel,
    open,
    onClose,
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [dismissed, setDismissed] = React.useState(false);
  const visible = open !== undefined ? open : !dismissed;
  if (!visible) return null;

  const canClose = closable ?? onClose !== undefined;
  const parts = connectAlert({
    tone,
    closeLabel: closeLabel ?? messages.close,
    onClose: () => {
      if (open === undefined) setDismissed(true);
      onClose?.();
    },
  });
  const ToneIcon = TONE_ICON[tone];

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      <span {...toPartProps(parts.icon)}>
        <ToneIcon />
      </span>
      <div {...toPartProps(parts.content)}>
        {isShown(title) ? <div {...toPartProps(parts.title)}>{title}</div> : null}
        {isShown(children) ? <div {...toPartProps(parts.description)}>{children}</div> : null}
      </div>
      {isShown(action) ? <div {...toPartProps(parts.action)}>{action}</div> : null}
      {canClose ? (
        <button {...toPartProps(parts.closeButton)}>
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
});
