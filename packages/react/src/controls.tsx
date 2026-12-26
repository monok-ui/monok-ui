'use client';

import {
  createPinInputMachine,
  type PinInputProps as CorePinInputProps,
} from '@monok-ui/core';
import {
  connectPinInput,
  isImeComposing,
  toReactProps,
} from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './toast.js';
export * from './slider.js';

export interface PinInputProps extends CorePinInputProps {
  className?: string;
}

export function PinInput({ className, ...coreProps }: PinInputProps) {
  const [snapshot, send] = useMachine(createPinInputMachine, coreProps);
  const parts = connectPinInput(snapshot, send);

  return (
    <div {...toReactProps(parts.root)} className={className}>
      {snapshot.cells.map((_cell, index) => {
        const cellProps = toReactProps(parts.getCellProps(index));
        return (
          <input
            key={index}
            {...cellProps}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            inputMode={coreProps.numericOnly ? 'numeric' : undefined}
            onPaste={(event) => {
              const pasted = event.clipboardData?.getData('text') ?? '';
              if (!pasted) return;
              event.preventDefault();
              send({ type: 'PASTE', text: pasted, index });
            }}
            onChange={(event) => {
              if (isImeComposing(event as unknown as { nativeEvent?: { isComposing?: boolean } })) return;
              const val = event.target.value;
              if (val.length > 1) {
                send({ type: 'PASTE', text: val, index });
              } else {
                send({ type: 'SET_CHAR', index, char: val });
              }
            }}
          />
        );
      })}
    </div>
  );
}
