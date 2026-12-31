import { computed, defineComponent, h, mergeProps, onMounted, ref, useId, watch, type PropType } from 'vue';
import type { SeparatorOrientation } from '@monok-ui/core';
import {
  connectAlert,
  connectAvatar,
  connectBadge,
  connectCard,
  connectEmptyState,
  connectProgress,
  connectSeparator,
  connectSkeleton,
  connectSpinner,
  syncAvatarImageStatus,
  toVueProps,
  type AlertTone,
  type AvatarImageStatus,
  type AvatarSize,
  type BadgeTone,
  type CardElevation,
  type HeadingLevel,
  type SkeletonShape,
  type SpinnerSize,
} from '@monok-ui/dom';
import { useMessages } from './i18n.js';
import { closeIcon, dangerIcon, infoIcon, isShown, slotOr, successIcon, warningIcon } from './internal/render.js';

export type { AlertTone, AvatarSize, BadgeTone, CardElevation, HeadingLevel, SkeletonShape, SpinnerSize };

const TONE_ICON: Record<AlertTone, () => ReturnType<typeof h>> = {
  info: infoIcon,
  success: successIcon,
  warning: warningIcon,
  danger: dangerIcon,
};

/**
 * @slot default - Text of the badge.
 */
export const MkBadge = defineComponent({
  name: 'MkBadge',
  props: {
    /** Color tone that communicates the status. */
    tone: { type: String as PropType<BadgeTone>, default: 'neutral' },
  },
  setup(props, { slots }) {
    return () => {
      const parts = connectBadge({ tone: props.tone });
      return h('span', toVueProps(parts.root), slots.default?.());
    };
  },
});

/**
 * @slot title - Heading, in place of the `title` prop.
 * @slot description - Text under the title, in place of the `description` prop.
 * @slot actions - Controls at the end of the header row.
 * @slot action - Same as `actions`. Ignored when that slot is used.
 * @slot footer - Content at the bottom of the card, below a divider line.
 * @slot default - Body of the card.
 */
export const MkCard = defineComponent({
  name: 'MkCard',
  props: {
    /** Heading text shown at the top of the card. */
    title: { type: String, default: undefined },
    /** Short supporting text shown under the title. */
    description: { type: String, default: undefined },
    /** Heading level used for the title element. */
    headingLevel: { type: Number as PropType<HeadingLevel>, default: 3 },
    /** Surface depth of the card. */
    elevation: { type: String as PropType<CardElevation>, default: 'default' },
  },
  setup(props, { slots }) {
    return () => {
      const parts = connectCard({ elevation: props.elevation });
      const title = slotOr(slots.title, props.title);
      const description = slotOr(slots.description, props.description);
      const actions = slots.actions?.() ?? slots.action?.();
      const footer = slots.footer?.();
      const body = slots.default?.();
      const hasTitle = isShown(title);
      const hasDescription = isShown(description);
      const hasActions = isShown(actions);
      const hasHeader = hasTitle || hasDescription || hasActions;

      return h('div', toVueProps(parts.root), [
        hasHeader
          ? h('div', toVueProps(parts.header), [
              hasTitle || hasDescription
                ? h('div', toVueProps(parts.heading), [
                    hasTitle ? h(`h${props.headingLevel}`, toVueProps(parts.title), [title]) : null,
                    hasDescription ? h('p', toVueProps(parts.description), [description]) : null,
                  ])
                : null,
              hasActions ? h('div', toVueProps(parts.actions), [actions]) : null,
            ])
          : null,
        isShown(body) ? h('div', toVueProps(parts.body), [body]) : null,
        isShown(footer) ? h('div', toVueProps(parts.footer), [footer]) : null,
      ]);
    };
  },
});

export const MkAvatar = defineComponent({
  name: 'MkAvatar',
  props: {
    /** Full name used for the accessible label and fallback initials. */
    name: { type: String, required: true },
    /** URL of the portrait image to display. */
    src: { type: String, default: undefined },
    /** Size preset for the circular frame. */
    size: { type: String as PropType<AvatarSize>, default: 'md' },
  },
  setup(props) {
    const imgRef = ref<HTMLImageElement | null>(null);
    const hasSrc = (src: string | undefined) => Boolean(src && src.trim().length > 0);
    const status = ref<AvatarImageStatus>(hasSrc(props.src) ? 'loading' : 'idle');

    watch(
      () => props.src,
      (next) => {
        status.value = hasSrc(next) ? 'loading' : 'idle';
      }
    );

    onMounted(() => {
      if (hasSrc(props.src)) syncAvatarImageStatus(imgRef.value, (next) => (status.value = next));
    });

    return () => {
      const parts = connectAvatar({
        name: props.name,
        src: props.src,
        status: status.value,
        size: props.size,
        onStatusChange: (next) => (status.value = next),
      });
      return h('span', toVueProps(parts.root), [
        parts.showImage ? h('img', { ...toVueProps(parts.image), ref: imgRef }) : null,
        parts.showFallback ? h('span', toVueProps(parts.fallback), parts.initials) : null,
      ]);
    };
  },
});

/**
 * @event close - The close button was pressed. Needs `closable`.
 * @slot title - Headline, in place of the `title` prop.
 * @slot default - Message under the title.
 * @slot action - Control beside the message, such as a button.
 */
export const MkAlert = defineComponent({
  name: 'MkAlert',
  props: {
    /** Severity tone that selects the icon, stripe color, and ARIA role. */
    tone: { type: String as PropType<AlertTone>, default: 'info' },
    /** Short headline for the message. */
    title: { type: String, default: undefined },
    /** Shows a close button when true. */
    closable: { type: Boolean, default: false },
    /** Accessible name for the close button. Defaults to the built-in close label. */
    closeLabel: { type: String, default: undefined },
    /** Controlled open state. Leave unset to dismiss locally. */
    open: { type: Boolean, default: undefined },
  },
  emits: ['close'],
  setup(props, { emit, slots }) {
    const messages = useMessages();
    const dismissed = ref(false);

    return () => {
      const visible = props.open !== undefined ? props.open : !dismissed.value;
      if (!visible) return null;

      const title = slotOr(slots.title, props.title);
      const body = slots.default?.();
      const action = slots.action?.();
      const parts = connectAlert({
        tone: props.tone,
        closeLabel: props.closeLabel ?? messages().close,
        onClose: () => {
          if (props.open === undefined) dismissed.value = true;
          emit('close');
        },
      });
      const renderIcon = TONE_ICON[props.tone];

      return h('div', toVueProps(parts.root), [
        h('span', toVueProps(parts.icon), [renderIcon()]),
        h('div', toVueProps(parts.content), [
          isShown(title) ? h('div', toVueProps(parts.title), [title]) : null,
          isShown(body) ? h('div', toVueProps(parts.description), [body]) : null,
        ]),
        isShown(action) ? h('div', toVueProps(parts.action), [action]) : null,
        props.closable ? h('button', toVueProps(parts.closeButton), [closeIcon()]) : null,
      ]);
    };
  },
});

/**
 * @slot label - Visible label, in place of the `label` prop.
 */
export const MkProgress = defineComponent({
  name: 'MkProgress',
  inheritAttrs: false,
  props: {
    /** Start of the id of the label. Generated when left out. */
    id: { type: String, default: undefined },
    /** Current value. Leave unset or null for an indeterminate bar. */
    value: { type: Number as PropType<number | null>, default: null },
    /** Lowest value in the range. */
    min: { type: Number, default: 0 },
    /** Highest value in the range. */
    max: { type: Number, default: 100 },
    /** Visible label linked to the progress bar. */
    label: { type: String, default: undefined },
    /** Text shown next to the label and read instead of the bare number. */
    valueText: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const generatedId = useId();
    const controlId = computed(() => props.id ?? generatedId);

    return () => {
      const label = slotOr(slots.label, props.label);
      const hasLabel = isShown(label);
      const {
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        ...rest
      } = attrs as Record<string, unknown>;
      const parts = connectProgress({
        id: controlId.value,
        value: props.value,
        min: props.min,
        max: props.max,
        hasLabel,
        valueText: props.valueText,
        ariaLabel: ariaLabel as string | undefined,
        ariaLabelledBy: ariaLabelledBy as string | undefined,
        ariaDescribedBy: ariaDescribedBy as string | undefined,
      });
      const shownValue = parts.indeterminate ? undefined : props.valueText;

      return h('div', mergeProps(toVueProps(parts.root), rest), [
        hasLabel || isShown(shownValue)
          ? h('div', toVueProps(parts.header), [
              hasLabel ? h('span', toVueProps(parts.label), [label]) : null,
              isShown(shownValue) ? h('span', toVueProps(parts.value), shownValue) : null,
            ])
          : null,
        h('div', toVueProps(parts.track), [
          h('div', {
            ...toVueProps(parts.indicator),
            style: parts.indeterminate ? undefined : { inlineSize: `${parts.percent ?? 0}%` },
          }),
        ]),
      ]);
    };
  },
});

export const MkSpinner = defineComponent({
  name: 'MkSpinner',
  props: {
    /** Accessible label announcing what is loading. Defaults to the built-in loading message. */
    label: { type: String, default: undefined },
    /** Diameter preset for the spinner ring. */
    size: { type: String as PropType<SpinnerSize>, default: 'md' },
  },
  setup(props) {
    const messages = useMessages();
    return () => {
      const resolvedLabel = props.label ?? messages().loading;
      const parts = connectSpinner({ label: resolvedLabel, size: props.size });
      return h('span', toVueProps(parts.root), [
        h('span', toVueProps(parts.ring)),
        h('span', toVueProps(parts.label), resolvedLabel),
      ]);
    };
  },
});

export const MkSkeleton = defineComponent({
  name: 'MkSkeleton',
  props: {
    /** Placeholder geometry: text lines, a circle, or a rectangle. */
    shape: { type: String as PropType<SkeletonShape>, default: 'rect' },
    /** Number of bars rendered when `shape` is `text`. */
    lines: { type: Number, default: 1 },
    /** Custom width for the placeholder. */
    width: { type: [String, Number], default: undefined },
    /** Custom height for the placeholder. */
    height: { type: [String, Number], default: undefined },
  },
  setup(props) {
    return () => {
      const parts = connectSkeleton({ shape: props.shape, lines: props.lines });
      const style: Record<string, string> = {};
      if (props.width !== undefined) {
        style.inlineSize = typeof props.width === 'number' ? `${props.width}px` : props.width;
      }
      if (props.height !== undefined) {
        style.blockSize = typeof props.height === 'number' ? `${props.height}px` : props.height;
      }
      return h(
        'div',
        { ...toVueProps(parts.root), style: Object.keys(style).length ? style : undefined },
        parts.lineCount > 1
          ? Array.from({ length: parts.lineCount }, (_, index) =>
              h('span', { key: index, ...toVueProps(parts.line) })
            )
          : undefined
      );
    };
  },
});

/**
 * @slot icon - Decorative icon above the title.
 * @slot title - Main heading, in place of the `title` prop.
 * @slot description - Helper text below the title, in place of the `description` prop.
 * @slot action - Primary action, such as a button to create or reset.
 * @slot actions - Same as `action`. Ignored when that slot is used.
 */
export const MkEmptyState = defineComponent({
  name: 'MkEmptyState',
  props: {
    /** Main heading explaining that there is nothing to show. */
    title: { type: String, required: true },
    /** Short helper text below the title. */
    description: { type: String, default: undefined },
    /** Heading level used for the title element. */
    headingLevel: { type: Number as PropType<HeadingLevel>, default: 3 },
  },
  setup(props, { slots }) {
    return () => {
      const parts = connectEmptyState();
      const icon = slots.icon?.();
      const description = slotOr(slots.description, props.description);
      const action = slots.action?.() ?? slots.actions?.();
      return h('div', toVueProps(parts.root), [
        isShown(icon) ? h('div', toVueProps(parts.icon), [icon]) : null,
        h(`h${props.headingLevel}`, toVueProps(parts.title), [slotOr(slots.title, props.title)]),
        isShown(description) ? h('p', toVueProps(parts.description), [description]) : null,
        isShown(action) ? h('div', toVueProps(parts.action), [action]) : null,
      ]);
    };
  },
});

/**
 * @slot default - Text between the line segments, in place of the `label` prop.
 */
export const MkSeparator = defineComponent({
  name: 'MkSeparator',
  props: {
    /** Direction of the dividing line. */
    orientation: { type: String as PropType<SeparatorOrientation>, default: 'horizontal' },
    /** Hides the line from screen readers when true. Set false to expose `role="separator"`. */
    decorative: { type: Boolean, default: true },
    /** Optional text centered between the line segments. */
    label: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const label = slotOr(slots.default, props.label);
      const hasLabel = isShown(label);
      const parts = connectSeparator({
        orientation: props.orientation,
        decorative: props.decorative,
        hasLabel,
      });
      return h('div', toVueProps(parts.root), [
        h('span', toVueProps(parts.line)),
        hasLabel ? h('span', toVueProps(parts.label), [label]) : null,
        hasLabel ? h('span', toVueProps(parts.line)) : null,
      ]);
    };
  },
});
