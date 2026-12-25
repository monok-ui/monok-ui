import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  ref,
  useId,
  watchEffect,
  type InjectionKey,
  type PropType,
  type ComputedRef,
} from 'vue';
import {
  createAsyncActionMachine,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
  type DialogDismissReason,
  type PresenceMode,
  type TabItemSpec,
  type TabsActivationMode,
  type TabsOrientation,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectAsyncButton,
  connectDialog,
  connectSwitch,
  connectTabs,
  getOverlayManager,
  toVueProps,
} from '@monok-ui/dom';
import type { ColorMode } from '@monok-ui/tokens';
import type {
  SolidButtonSize,
  SolidButtonVariant,
  SolidPresetName,
} from '@monok-ui/design-sculpted-solid/rn';
import { useMachine } from './use-machine.js';

export interface VueDesignScope {
  design: string;
  preset: string;
  mode: ColorMode;
}

const DESIGN_SCOPE_KEY: InjectionKey<ComputedRef<VueDesignScope>> = Symbol('monok-design-scope');

export const MonokProvider = defineComponent({
  name: 'MonokProvider',
  props: {
    design: { type: String, default: 'solid' },
    preset: { type: String as PropType<SolidPresetName | (string & {})>, default: 'crisp' },
    mode: { type: String as PropType<ColorMode>, default: 'light' },
  },
  setup(props, { slots }) {
    const scope = computed<VueDesignScope>(() => ({
      design: props.design,
      preset: props.preset,
      mode: props.mode,
    }));
    provide(DESIGN_SCOPE_KEY, scope);

    return () =>
      h(
        'div',
        {
          'data-mk-design': props.design,
          'data-mk-preset': props.preset,
          'data-mk-mode': props.mode,
        },
        slots.default?.()
      );
  },
});

export const MkButton = defineComponent({
  name: 'MkButton',
  props: {
    variant: { type: String as PropType<SolidButtonVariant>, default: 'primary' },
    size: { type: String as PropType<SolidButtonSize>, default: 'md' },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: undefined },
    doneDurationMs: { type: Number, default: 1400 },
    /**
     * Optional async/sync action prop (separated from `@press` emit so Vue's
     * `@press -> props.onPress` mapping never double-invokes payment/submit handlers).
     */
    action: { type: Function as PropType<() => void | Promise<void>>, default: undefined },
    loadingLabel: { type: String, default: '处理中…' },
    doneLabel: { type: String, default: '已完成 ✓' },
  },
  emits: ['press', 'complete', 'error'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createAsyncActionMachine, () => ({
      disabled: props.disabled,
      pending: props.loading,
      onAction: () => {
        emit('press');
        return props.action?.();
      },
      onComplete: (opSeq: number) => emit('complete', opSeq),
      onError: (err: unknown, opSeq: number) => emit('error', err, opSeq),
    }));

    watchEffect(() => {
      const snap = snapshot.value;
      if (snap.status === 'completed' && props.doneDurationMs > 0) {
        send({ type: 'SCHEDULE_RESET', afterMs: props.doneDurationMs, opSeq: snap.activeOpSeq });
      }
    });

    return () => {
      const snap = snapshot.value;
      const parts = connectAsyncButton(snap, send);
      const body =
        snap.status === 'pending'
          ? props.loadingLabel
          : snap.status === 'completed'
            ? props.doneLabel
            : slots.default?.();

      return h(
        'button',
        {
          ...toVueProps(parts.root),
          'data-variant': props.variant,
          'data-size': props.size,
        },
        [h('span', toVueProps(parts.label), body)]
      );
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
    name: { type: String, default: undefined },
    value: { type: String, default: 'on' },
    label: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { slots, emit }) {
    const labelId = useId();
    const { snapshot, send } = useMachine(createSwitchMachine, () => ({
      checked: props.modelValue,
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      name: props.name,
      value: props.value,
      onCheckedChange: (checked: boolean) => {
        emit('update:modelValue', checked);
        emit('change', checked);
      },
    }));

    return () => {
      const hasLabel = Boolean(props.label || slots.default);
      const parts = connectSwitch(snapshot.value, send, {
        labelId: hasLabel ? labelId : undefined,
        name: props.name,
        value: props.value,
      });
      const children = [h('button', toVueProps(parts.track), [h('span', toVueProps(parts.thumb))])];
      if (parts.hiddenInput) {
        children.push(h('input', { ...toVueProps(parts.hiddenInput), readonly: true, hidden: true }));
      }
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
    presenceMode: { type: String as PropType<PresenceMode>, default: 'immediate' },
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
  },
  emits: ['update:open', 'openChange'],
  setup(props, { slots, emit }) {
    const uid = useId();
    const contentEl = ref<HTMLElement | null>(null);
    const scope = inject(
      DESIGN_SCOPE_KEY,
      computed<VueDesignScope>(() => ({ design: 'solid', preset: 'crisp', mode: 'light' }))
    );

    const { snapshot, send } = useMachine(createDialogMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      closeOnBackdrop: props.closeOnBackdrop,
      closeOnEscape: props.closeOnEscape,
      presenceMode: props.presenceMode,
      onOpenChange: (nextOpen: boolean, reason?: DialogDismissReason) => {
        emit('update:open', nextOpen);
        emit('openChange', nextOpen, reason);
      },
    }));

    watchEffect((onCleanup) => {
      const cleanup = bindDialogDocumentEffects({
        id: `mk-vue-dlg-${uid}`,
        open: snapshot.value.open,
        contentEl: contentEl.value,
        closeOnEscape: props.closeOnEscape,
        onEscape: () => send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
      });
      onCleanup(cleanup);
    });

    watchEffect(() => {
      if (snapshot.value.open && contentEl.value) {
        getOverlayManager().updateContentElement(`mk-vue-dlg-${uid}`, contentEl.value);
      }
    });

    return () => {
      const snap = snapshot.value;
      if (!snap.present) return null;
      const parts = connectDialog(snap, send, {
        titleId: props.title ? `mk-dlg-t-${uid}` : undefined,
        descriptionId: props.description ? `mk-dlg-d-${uid}` : undefined,
      });

      const contentChildren = [];
      if (props.title) contentChildren.push(h('h2', toVueProps(parts.title), props.title));
      if (props.description) contentChildren.push(h('p', toVueProps(parts.description), props.description));
      if (slots.default) contentChildren.push(...slots.default());

      return h(
        'div',
        {
          ...toVueProps(parts.backdrop),
          'data-mk-design': scope.value.design,
          'data-mk-preset': scope.value.preset,
          'data-mk-mode': scope.value.mode,
        },
        [
          h(
            'div',
            {
              ...toVueProps(parts.content),
              ref: (el: unknown) => {
                contentEl.value = el instanceof HTMLElement ? el : null;
              },
            },
            contentChildren
          ),
        ]
      );
    };
  },
});

export interface VueTabItem extends TabItemSpec {
  label: string;
  content?: string;
}

export const MkTabs = defineComponent({
  name: 'MkTabs',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    items: { type: Array as PropType<VueTabItem[]>, required: true },
    orientation: { type: String as PropType<TabsOrientation>, default: 'horizontal' },
    activationMode: { type: String as PropType<TabsActivationMode>, default: 'automatic' },
    loop: { type: Boolean, default: true },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const baseId = useId();
    const { snapshot, send } = useMachine(createTabsMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items.map(({ value, disabled }) => ({ value, disabled })),
      orientation: props.orientation,
      activationMode: props.activationMode,
      loop: props.loop,
      onValueChange: (val: string) => {
        emit('update:modelValue', val);
        emit('change', val);
      },
    }));

    return () => {
      const parts = connectTabs(snapshot.value, send, baseId);
      return h('div', toVueProps(parts.root), [
        h(
          'div',
          toVueProps(parts.list),
          props.items.map((item) =>
            h(
              'button',
              {
                key: item.value,
                ...toVueProps(parts.getTriggerProps({ value: item.value, disabled: item.disabled })),
              },
              item.label
            )
          )
        ),
        ...props.items.map((item) =>
          h(
            'div',
            {
              key: item.value,
              ...toVueProps(parts.getPanelProps(item.value)),
            },
            item.content ?? ''
          )
        ),
      ]);
    };
  },
});
