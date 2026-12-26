import { defineComponent, h, nextTick, ref, watch, type PropType } from 'vue';
import { createEditableMachine, type LivePoliteness } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkEditable = defineComponent({
  name: 'MkEditable',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Click to edit' },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    submitOnBlur: { type: Boolean, default: true },
    trimOnCommit: { type: Boolean, default: false },
    inputLabel: { type: String, default: 'Edit value' },
  },
  emits: ['update:modelValue', 'commit', 'cancel'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createEditableMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      placeholder: props.placeholder,
      disabled: props.disabled,
      readOnly: props.readOnly,
      submitOnBlur: props.submitOnBlur,
      trimOnCommit: props.trimOnCommit,
      onValueChange: (val: string) => emit('update:modelValue', val),
      onValueCommit: (val: string) => emit('commit', val),
      onCancel: (prev: string) => emit('cancel', prev),
    }));

    const inputEl = ref<HTMLInputElement | null>(null);
    const triggerEl = ref<HTMLButtonElement | null>(null);

    watch(
      () => snapshot.value.editing,
      async (editing, wasEditing) => {
        await nextTick();
        if (editing && !wasEditing) {
          inputEl.value?.focus();
          inputEl.value?.select();
        } else if (!editing && wasEditing) {
          triggerEl.value?.focus();
        }
      }
    );

    return () =>
      h(
        'div',
        {
          'data-scope': 'editable',
          'data-part': 'root',
          'data-state': snapshot.value.state,
          'data-disabled': snapshot.value.disabled ? 'true' : undefined,
        },
        snapshot.value.editing
          ? [
              h('input', {
                ref: inputEl,
                type: 'text',
                'data-part': 'input',
                'aria-label': props.inputLabel,
                value: snapshot.value.draft,
                onInput: (e: Event) => send({ type: 'CHANGE', value: (e.target as HTMLInputElement).value }),
                onBlur: () => send({ type: 'BLUR' }),
                onKeydown: (e: KeyboardEvent) => {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    send({ type: 'COMMIT' });
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    send({ type: 'CANCEL' });
                  }
                },
              }),
            ]
          : [
              h(
                'button',
                {
                  ref: triggerEl,
                  type: 'button',
                  'data-part': 'preview',
                  'data-empty': snapshot.value.isEmpty ? 'true' : undefined,
                  disabled: snapshot.value.disabled,
                  'aria-readonly': snapshot.value.readOnly ? 'true' : undefined,
                  onClick: () => send({ type: 'EDIT' }),
                },
                snapshot.value.isEmpty ? props.placeholder : snapshot.value.value
              ),
            ]
      );
  },
});

export const MkLiveRegion = defineComponent({
  name: 'MkLiveRegion',
  props: {
    message: { type: String, required: true },
    politeness: { type: String as PropType<LivePoliteness>, default: 'polite' },
    visuallyHidden: { type: Boolean, default: true },
  },
  setup(props) {
    return () =>
      h(
        'div',
        {
          'data-scope': 'live-region',
          'data-part': 'root',
          'data-hidden': props.visuallyHidden ? 'true' : undefined,
          role: props.politeness === 'assertive' ? 'alert' : 'status',
          'aria-live': props.politeness,
          'aria-atomic': 'true',
        },
        props.message
      );
  },
});

export { MkEmptyState } from './display.js';
