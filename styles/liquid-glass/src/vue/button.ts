import { defineComponent, h, mergeProps, watchEffect, type PropType } from 'vue';
import { createAsyncActionMachine } from '@monok-ui/core';
import { connectActionButton, reportUnhandledError } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';
import { isShown, slotOr } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

/**
 * @event press - The button was pressed. Fires before `action` runs, and never while disabled or loading.
 * @event complete - The `action` promise resolved. Receives the number of the press, counted from 1.
 * @slot default - Label of the button.
 * @slot loading - Replaces the label while loading, in place of the `loadingLabel` prop.
 * @slot done - Shown in place of the `doneLabel` prop. Has no effect when that prop is not set.
 */
export const Button = defineComponent({
  name: 'Button',
  inheritAttrs: false,
  props: {
    /** Visual weight. Use one `primary` per view. */
    variant: { type: String as PropType<SolidButtonVariant>, default: 'primary' },
    /** Control height: 30, 36 or 44 pixels. */
    size: { type: String as PropType<SolidButtonSize>, default: 'md' },
    /** Submits or resets the form around it when set. */
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
    /** Blocks the button. */
    disabled: { type: Boolean, default: false },
    /** Runs on click. Return a promise and the button shows a spinner until it settles. */
    action: { type: Function as PropType<() => void | Promise<void>>, default: undefined },
    /** Shows the spinner and blocks clicks. Overrides the state tracked from `action`. */
    loading: { type: Boolean, default: undefined },
    /** Replaces the label while loading. By default the label's width is kept. */
    loadingLabel: { type: String, default: undefined },
    /** Shown briefly after the `action` promise resolves. */
    doneLabel: { type: String, default: undefined },
    /** How long `doneLabel` stays visible, in milliseconds. */
    doneDurationMs: { type: Number, default: 1400 },
    /** Called when `action` throws or rejects. Without it the error is reported globally. */
    onError: { type: Function as PropType<(error: unknown, opSeq: number) => void>, default: undefined },
  },
  emits: ['press', 'complete'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const { snapshot, send } = useMachine(createAsyncActionMachine, () => ({
      disabled: props.disabled,
      pending: props.loading,
      onAction: () => {
        emit('press');
        return props.action?.();
      },
      onComplete: (opSeq: number) => emit('complete', opSeq),
      onError: props.onError ?? reportUnhandledError,
    }));

    watchEffect(() => {
      const { status, activeOpSeq } = snapshot.value;
      if (status !== 'completed') return;
      send({
        type: 'SCHEDULE_RESET',
        afterMs: props.doneLabel ? props.doneDurationMs : 0,
        opSeq: activeOpSeq,
      });
    });

    return () => {
      const snap = snapshot.value;
      const loadingLabel = slotOr(slots.loading, props.loadingLabel);
      const doneLabel = slotOr(slots.done, props.doneLabel);
      const parts = connectActionButton(snap, send, {
        type: props.type,
        hasLoadingLabel: isShown(loadingLabel),
        hasDoneLabel: isShown(doneLabel),
      });
      const { onClick, ...rest } = attrs as { onClick?: unknown } & Record<string, unknown>;
      const handlers = ([] as unknown[]).concat(onClick ?? []) as Array<(event: MouseEvent) => void>;
      const content = { default: slots.default?.(), loading: loadingLabel, done: doneLabel }[
        parts.content
      ];
      return h(
        'button',
        {
          ...mergeProps(
            toPartProps(parts.root, __mkTheme.value),
            { 'data-variant': props.variant, 'data-size': props.size },
            rest
          ),
          onClick: (event: MouseEvent) => {
            if (!snapshot.value.interactive) {
              event.preventDefault();
              return;
            }
            for (const handler of handlers) handler(event);
            send({ type: 'TRIGGER' });
          },
        },
        [
          snap.pending ? h('span', toPartProps(parts.spinner)) : null,
          h('span', toPartProps(parts.label), [content]),
        ]
      );
    };
  },
});
