import { defineComponent, h, watchEffect, type PropType } from 'vue';
import {
  createButtonMachine,
  createDialogMachine,
  createSwitchMachine,
  type ButtonSize,
  type ButtonVariant,
  type DialogDismissReason,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectButton,
  connectDialog,
  connectSwitch,
  toVueProps,
} from '@monok-ui/dom';
import type { ColorMode, ThemePresetName } from '@monok-ui/tokens';
import { useMachine } from './use-machine.js';

export const MonokProvider = defineComponent({
  name: 'MonokProvider',
  props: {
    preset: { type: String as PropType<ThemePresetName>, default: 'crisp' },
    mode: { type: String as PropType<ColorMode>, default: 'light' },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'div',
        { 'data-monok-theme': props.preset, 'data-monok-mode': props.mode },
        slots.default?.()
      );
  },
});

export const MkButton = defineComponent({
  name: 'MkButton',
  props: {
    variant: { type: String as PropType<ButtonVariant>, default: 'primary' },
    size: { type: String as PropType<ButtonSize>, default: 'md' },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: undefined },
    doneDurationMs: { type: Number, default: 1400 },
    onPress: { type: Function as PropType<() => void | Promise<void>>, default: undefined },
    loadingLabel: { type: String, default: '处理中…' },
    doneLabel: { type: String, default: '已完成 ✓' },
  },
  emits: ['press'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createButtonMachine, () => ({
      variant: props.variant,
      size: props.size,
      disabled: props.disabled,
      loading: props.loading,
      doneDurationMs: props.doneDurationMs,
      onPress: () => {
        emit('press');
        return props.onPress?.();
      },
    }));

    return () => {
      const snap = snapshot.value;
      const parts = connectButton(snap, send);
      const body =
        snap.status === 'loading'
          ? props.loadingLabel
          : snap.status === 'done'
            ? props.doneLabel
            : slots.default?.();

      return h('button', toVueProps(parts.root), [h('span', toVueProps(parts.label), body)]);
    };
  },
});

export const MkSwitch = defineComponent({
  name: 'MkSwitch',
  props: {
    modelValue: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    label: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { slots, emit }) {
    const labelId = `mk-sw-${Math.random().toString(36).slice(2, 8)}`;
    const { snapshot, send } = useMachine(createSwitchMachine, () => ({
      checked: props.modelValue,
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onCheckedChange: (checked: boolean) => {
        emit('update:modelValue', checked);
        emit('change', checked);
      },
    }));

    return () => {
      const hasLabel = Boolean(props.label || slots.default);
      const parts = connectSwitch(snapshot.value, send, hasLabel ? { labelId } : undefined);
      const children = [h('button', toVueProps(parts.track), [h('span', toVueProps(parts.thumb))])];
      if (hasLabel) {
        children.push(h('span', toVueProps(parts.label), slots.default?.() ?? props.label));
      }
      return h('div', toVueProps(parts.root), children);
    };
  },
});

export const MkDialog = defineComponent({
  name: 'MkDialog',
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    closeOnBackdrop: { type: Boolean, default: true },
    closeOnEscape: { type: Boolean, default: true },
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
  },
  emits: ['update:open', 'openChange'],
  setup(props, { slots, emit }) {
    const uid = Math.random().toString(36).slice(2, 8);
    const { snapshot, send } = useMachine(createDialogMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      closeOnBackdrop: props.closeOnBackdrop,
      closeOnEscape: props.closeOnEscape,
      onOpenChange: (nextOpen: boolean, reason?: DialogDismissReason) => {
        emit('update:open', nextOpen);
        emit('openChange', nextOpen, reason);
      },
    }));

    watchEffect((onCleanup) => {
      const cleanup = bindDialogDocumentEffects(snapshot.value.open, () =>
        send({ type: 'CLOSE', reason: 'escape' })
      );
      onCleanup(cleanup);
    });

    return () => {
      const snap = snapshot.value;
      if (!snap.open) return null;
      const parts = connectDialog(snap, send, {
        titleId: props.title ? `mk-dlg-t-${uid}` : undefined,
        descriptionId: props.description ? `mk-dlg-d-${uid}` : undefined,
      });

      const contentChildren = [];
      if (props.title) contentChildren.push(h('h2', toVueProps(parts.title), props.title));
      if (props.description) contentChildren.push(h('p', toVueProps(parts.description), props.description));
      if (slots.default) contentChildren.push(...slots.default());

      return h('div', toVueProps(parts.backdrop), [h('div', toVueProps(parts.content), contentChildren)]);
    };
  },
});
