import {
  computed,
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue';
import {
  attachMessageListAutoScroll,
  connectMessage,
  connectMessageBar,
  connectMessageList,
  syncMessageBarHeight,
  toVueProps,
  type MessageFrom,
} from '@monok-ui/dom';
import { useTranslator } from './i18n.js';
import { isShown, slotOr } from './internal/render.js';

export type { MessageFrom };

/**
 * @slot default - The messages, as `MkMessage`.
 */
export const MkMessageList = defineComponent({
  name: 'MkMessageList',
  inheritAttrs: false,
  props: {
    /** Shows an animated typing indicator bubble with a screen-reader label. */
    typing: { type: Boolean, default: false },
    /** Accessible name for the conversation log. */
    ariaLabel: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const translator = useTranslator();
    const rootRef = ref<HTMLElement | null>(null);
    let controller: ReturnType<typeof attachMessageListAutoScroll> | null = null;

    onMounted(() => {
      if (rootRef.value) controller = attachMessageListAutoScroll(rootRef.value);
    });
    watch(
      () => props.typing,
      () => controller?.notifyChange(),
      { flush: 'post' }
    );
    onBeforeUnmount(() => {
      controller?.destroy();
      controller = null;
    });

    return () => {
      const { messages } = translator();
      const { 'aria-label': attrLabel, ...rest } = attrs;
      const parts = connectMessageList({
        label: props.ariaLabel ?? (attrLabel as string | undefined) ?? messages.messagesLabel,
        typing: props.typing,
        typingLabel: messages.typingIndicator,
      });

      return h(
        'div',
        { ...mergeProps(toVueProps(parts.root), rest), ref: rootRef },
        [
          slots.default?.(),
          props.typing
            ? h('div', toVueProps(parts.typing), [
                h('div', toVueProps(parts.typingBubble), [
                  h('span', toVueProps(parts.typingDot)),
                  h('span', toVueProps(parts.typingDot)),
                  h('span', toVueProps(parts.typingDot)),
                  h('span', toVueProps(parts.typingText), messages.typingIndicator),
                ]),
              ])
            : null,
        ]
      );
    };
  },
});

/**
 * @slot avatar - Picture or text beside the bubble, in place of the `avatar` prop.
 * @slot default - Bubble content.
 */
export const MkMessage = defineComponent({
  name: 'MkMessage',
  inheritAttrs: false,
  props: {
    /** Sender side for alignment, color and grouping. */
    from: { type: String as PropType<MessageFrom>, required: true },
    /** Optional sender name shown above the first bubble in a group. */
    author: { type: String, default: undefined },
    /** Optional avatar text or use the `#avatar` slot. */
    avatar: { type: String, default: undefined },
    /** Optional timestamp shown in the metadata line under the bubble. */
    time: { type: String, default: undefined },
    /** Optional delivery status shown under the bubble. */
    status: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const parts = connectMessage({ from: props.from, author: props.author });
      const avatarContent = slotOr(slots.avatar, props.avatar);
      const showMeta = isShown(props.time) || isShown(props.status);

      return h('div', mergeProps(toVueProps(parts.root), attrs), [
        isShown(avatarContent) ? h('div', toVueProps(parts.avatar), [avatarContent]) : null,
        h('div', toVueProps(parts.body), [
          isShown(props.author) ? h('span', toVueProps(parts.author), props.author) : null,
          h('div', toVueProps(parts.bubble), slots.default?.()),
          showMeta
            ? h('div', toVueProps(parts.meta), [
                isShown(props.time) ? h('span', toVueProps(parts.time), props.time) : null,
                isShown(props.status) ? h('span', toVueProps(parts.status), props.status) : null,
              ])
            : null,
        ]),
      ]);
    };
  },
});

const sendArrowIcon = () =>
  h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2.1,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [h('path', { d: 'M8 12.5v-9m-4 4 4-4 4 4' })]
  );

/**
 * @event update:modelValue - The draft text changed. Does not fire when sending empties the field.
 * @event send - The send button or Enter was pressed. Receives the text. With `v-model`, empty it yourself.
 * @slot leading - Control before the text field.
 * @slot trailing - Control after the text field.
 */
export const MkMessageBar = defineComponent({
  name: 'MkMessageBar',
  inheritAttrs: false,
  props: {
    /** Controlled draft text. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial draft text when uncontrolled. */
    defaultValue: { type: String, default: '' },
    /** Placeholder and accessible label for the text input. */
    placeholder: { type: String, default: undefined },
    /** Accessible label for the round send button. */
    sendLabel: { type: String, default: undefined },
    /** Disables typing and sending. */
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'send'],
  setup(props, { attrs, emit, slots }) {
    const translator = useTranslator();
    const innerValue = ref(props.defaultValue);
    const currentValue = computed(() =>
      props.modelValue !== undefined ? props.modelValue : innerValue.value
    );
    const textareaRef = ref<HTMLTextAreaElement | null>(null);
    let composing = false;

    const handleSend = (liveValue?: string) => {
      const text = liveValue ?? currentValue.value;
      if (props.disabled || text.trim().length === 0) return;
      emit('send', text);
      if (props.modelValue === undefined) {
        innerValue.value = '';
        if (textareaRef.value) {
          textareaRef.value.value = '';
          syncMessageBarHeight(textareaRef.value);
          textareaRef.value.focus();
        }
      } else {
        textareaRef.value?.focus();
      }
    };

    onMounted(() => {
      if (textareaRef.value) syncMessageBarHeight(textareaRef.value);
    });
    watch(
      currentValue,
      () => {
        if (textareaRef.value) syncMessageBarHeight(textareaRef.value);
      },
      { flush: 'post' }
    );

    return () => {
      const { messages } = translator();
      const parts = connectMessageBar({
        value: currentValue.value,
        placeholder: props.placeholder ?? messages.messagePlaceholder,
        sendLabel: props.sendLabel ?? messages.send,
        disabled: props.disabled,
        isComposing: () => composing,
        onCompositionChange: (flag) => {
          composing = flag;
        },
        onInput: (next) => {
          if (props.modelValue === undefined) innerValue.value = next;
          emit('update:modelValue', next);
        },
        onSend: handleSend,
      });
      const leadingContent = slots.leading?.();
      const trailingContent = slots.trailing?.();

      return h('div', mergeProps(toVueProps(parts.root), attrs), [
        isShown(leadingContent) ? h('div', toVueProps(parts.leading), leadingContent) : null,
        h('div', toVueProps(parts.field), [
          h('textarea', { ...toVueProps(parts.input), ref: textareaRef }),
          h('button', toVueProps(parts.send), [sendArrowIcon()]),
        ]),
        isShown(trailingContent) ? h('div', toVueProps(parts.trailing), trailingContent) : null,
      ]);
    };
  },
});
