import { computed, defineComponent, h, mergeProps, ref, useId, watch, type PropType, type VNodeChild } from 'vue';
import { createAccordionMachine, createPaginationMachine } from '@monok-ui/core';
import { connectBreadcrumb, connectPagination, connectStepper, createAccordionControl, focusRevealedBreadcrumbItem, type HeadingLevel, type StepperOrientation } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useTranslator } from './theme.js';
import { checkIcon, chevronIcon, chevronLeftIcon, chevronRightIcon, isShown } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

export type { HeadingLevel, StepperOrientation };

/* Accordion */

export interface VueAccordionItem {
  /** Unique identifier for this section. */
  value: string;
  /** Visible heading text shown on the toggle button. */
  title: string;
  /** Text of the section. For anything richer, use the slot named after `value`. */
  content?: string;
  /** Prevents the section from being toggled or focused with arrows. */
  disabled?: boolean;
}

/**
 * A slot named after the `value` of a section fills it, in place of its `content`.
 *
 * @event update:modelValue - A section was opened or closed. Receives the values of all open sections.
 */
export const Accordion = defineComponent({
  name: 'Accordion',
  inheritAttrs: false,
  props: {
    /** Id of the accordion. The ids of its buttons and panels start with it. */
    id: { type: String, default: undefined },
    /** Sections rendered inside the accordion. */
    items: { type: Array as PropType<VueAccordionItem[]>, required: true },
    /** Controlled expanded section values. Use with `v-model`. */
    modelValue: { type: Array as PropType<string[]>, default: undefined },
    /** Initially expanded section values without `v-model`. */
    defaultValue: { type: Array as PropType<string[]>, default: () => [] },
    /** Allows more than one section to stay open at the same time. */
    multiple: { type: Boolean, default: false },
    /** Allows the last open section to be closed in single mode. */
    collapsible: { type: Boolean, default: true },
    /** Heading level wrapping each section toggle button. */
    headingLevel: { type: Number as PropType<HeadingLevel>, default: 3 },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const baseId = computed(() => props.id ?? generatedId);
    const { snapshot, send, machine } = useMachine(createAccordionMachine, () => ({
      items: props.items.map(({ value, disabled }) => ({ value, disabled })),
      value: props.modelValue,
      defaultValue: props.defaultValue,
      multiple: props.multiple,
      collapsible: props.collapsible,
      onValueChange: (value: string[]) => emit('update:modelValue', value),
    }));

    return () => {
      const control = createAccordionControl({
        id: baseId.value,
        send,
        getSnapshot: () => machine.getSnapshot(),
      });
      const itemSpecs = props.items.map(({ value, disabled }) => ({ value, disabled }));
      const parts = control.connect(snapshot.value, {
        items: itemSpecs,
        headingLevel: props.headingLevel,
      });
      const headingTag = `h${props.headingLevel}`;

      return h('div', mergeProps(toPartProps(parts.root, __mkTheme.value), attrs, props.id ? { id: props.id } : {}),
        props.items.map((item, index) =>
          h('div', { key: item.value, ...toPartProps(parts.getItem(item, index)) }, [
            h(headingTag, toPartProps(parts.getHeading(item, index)), [
              h('button', toPartProps(parts.getTrigger(item, index)), [
                h('span', toPartProps(parts.getTitle()), item.title),
                h('span', toPartProps(parts.getIndicator(item)), [chevronIcon()]),
              ]),
            ]),
            h('div', toPartProps(parts.getContent(item, index)), slots[item.value]?.() ?? item.content),
          ])
        )
      );
    };
  },
});

/* Breadcrumb */

export interface VueBreadcrumbItem {
  /** Text displayed for this step in the path. */
  label: string;
  /** Destination URL for intermediate links. */
  href?: string;
  /** Called when the user activates an intermediate item. */
  onClick?: (event: MouseEvent) => void;
}

/**
 * @slot {{ item: VueBreadcrumbItem; props: object }} link - Custom link, such as a router link. Bind `props`.
 */
export const Breadcrumb = defineComponent({
  name: 'Breadcrumb',
  inheritAttrs: false,
  props: {
    /** Path entries from root to the current page. */
    items: { type: Array as PropType<VueBreadcrumbItem[]>, required: true },
    /** Maximum number of visible entries before collapsing middle items behind a button. */
    maxItems: { type: Number, default: undefined },
    /** Accessible name for the navigation landmark. Defaults to the built-in label. */
    ariaLabel: { type: String, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const navRef = ref<HTMLElement | null>(null);
    const expanded = ref(false);
    const pendingFocusIndex = ref<number | null>(null);

    watch(
      () => expanded.value,
      (isExpanded) => {
        if (!isExpanded || pendingFocusIndex.value === null) return;
        const target = pendingFocusIndex.value;
        pendingFocusIndex.value = null;
        focusRevealedBreadcrumbItem(navRef.value, target);
      },
      { flush: 'post' }
    );

    return () => {
      const { locale, messages, t } = translator();
      const parts = connectBreadcrumb({
        items: props.items,
        maxItems: props.maxItems,
        expanded: expanded.value,
        locale,
        label: props.ariaLabel ?? (attrs['aria-label'] as string | undefined) ?? messages.breadcrumbLabel,
        showMoreLabel: (count) => t('showMoreItems', { count }),
        onExpand: (revealIndex) => {
          pendingFocusIndex.value = revealIndex;
          expanded.value = true;
        },
      });
      const { 'aria-label': _label, ...rest } = attrs;

      return h('nav', { ...mergeProps(toPartProps(parts.root, __mkTheme.value), rest), ref: navRef }, [
        h(
          'ol',
          toPartProps(parts.list),
          parts.entries.map((info, listIndex) => {
            const item = info.kind === 'item' ? props.items[info.originalIndex] : undefined;
            const linkProps =
              item && item.href !== undefined
                ? toPartProps(parts.getLink({ href: item.href, onClick: item.onClick }))
                : undefined;

            return h(
              'li',
              {
                key: info.kind === 'ellipsis' ? 'ellipsis' : `${info.originalIndex}-${info.entry.label}`,
                ...toPartProps(parts.getItem(info)),
              },
              [
                listIndex > 0 ? h('span', toPartProps(parts.getSeparator()), [chevronRightIcon()]) : null,
                info.kind === 'ellipsis'
                  ? h('button', toPartProps(parts.getEllipsis(info.hiddenCount, listIndex)), '…')
                  : info.isCurrent
                    ? h('span', toPartProps(parts.getCurrent()), info.entry.label)
                    : item?.href !== undefined
                      ? slots.link
                        ? slots.link({ item, props: linkProps })
                        : h('a', linkProps, info.entry.label)
                      : item?.onClick
                        ? h('button', toPartProps(parts.getButton({ onClick: item.onClick })), info.entry.label)
                        : h('span', { 'data-scope': 'breadcrumb', 'data-part': 'text', class: 'mk-solid-breadcrumb-text' }, info.entry.label),
              ]
            );
          })
        ),
      ]);
    };
  },
});

/* Pagination */

/**
 * @event update:page - Another page was chosen. Receives its number, counted from 1.
 */
export const Pagination = defineComponent({
  name: 'Pagination',
  inheritAttrs: false,
  props: {
    /** Controlled active page number (1-indexed). */
    page: { type: Number, default: undefined },
    /** Initial active page when uncontrolled. */
    defaultPage: { type: Number, default: 1 },
    /** Total number of items across all pages. */
    totalItems: { type: Number, required: true },
    /** Number of items shown per page. */
    pageSize: { type: Number, default: 10 },
    /** Number of neighboring pages shown on each side of the current page. */
    siblingCount: { type: Number, default: 1 },
    /** Returns the URL of a page. All pages, and the arrows, are then real links. */
    getHref: { type: Function as PropType<(page: number) => string>, default: undefined },
    /** Accessible name for the navigation landmark. Defaults to the built-in label. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:page'],
  setup(props, { attrs, emit }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const { snapshot, send } = useMachine(createPaginationMachine, () => ({
      page: props.page,
      defaultPage: props.defaultPage,
      totalItems: props.totalItems,
      pageSize: props.pageSize,
      siblingCount: props.siblingCount,
      onPageChange: (next: number) => emit('update:page', next),
    }));

    return () => {
      const { locale, messages, t } = translator();
      const parts = connectPagination(snapshot.value, send, {
        label: props.ariaLabel ?? (attrs['aria-label'] as string | undefined) ?? messages.paginationLabel,
        previousLabel: messages.previousPage,
        nextLabel: messages.nextPage,
        pageLabel: (formatted) => t('pageLabel', { page: formatted }),
        locale,
        getHref: props.getHref,
      });
      const { 'aria-label': _label, ...rest } = attrs;
      const step = props.getHref ? 'a' : 'button';

      return h('nav', mergeProps(toPartProps(parts.root, __mkTheme.value), rest), [
        h('ul', toPartProps(parts.list), [
          h('li', toPartProps(parts.item), [h(step, toPartProps(parts.previous), [chevronLeftIcon()])]),
          ...snapshot.value.tokens.map((token, index) =>
            h(
              'li',
              { key: token === 'ellipsis' ? `ellipsis-${index}` : token, ...toPartProps(parts.item) },
              [
                token === 'ellipsis'
                  ? h('span', toPartProps(parts.ellipsis), '…')
                  : h(step, toPartProps(parts.getPage(token)), parts.formatPage(token)),
              ]
            )
          ),
          h('li', toPartProps(parts.item), [h(step, toPartProps(parts.next), [chevronRightIcon()])]),
        ]),
      ]);
    };
  },
});

/* Stepper */

export interface VueStepperStep {
  /** Unique identifier for this step. */
  id: string;
  /** Short title shown beside or below the step marker. */
  label: string;
  /** Optional supporting line explaining the step. */
  description?: string;
}

export const Stepper = defineComponent({
  name: 'Stepper',
  inheritAttrs: false,
  props: {
    /** Ordered list of task steps to display. */
    steps: { type: Array as PropType<VueStepperStep[]>, required: true },
    /** Zero-based index of the active step. */
    current: { type: Number, required: true },
    /** Makes finished steps clickable. Listen with `@step-click`. */
    onStepClick: {
      type: Function as PropType<(index: number, step: VueStepperStep) => void>,
      default: undefined,
    },
    /** Layout direction for the step sequence. */
    orientation: { type: String as PropType<StepperOrientation>, default: 'horizontal' },
    /** Accessible name for the list. Defaults to the built-in progress label. */
    ariaLabel: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();

    return () => {
      const { locale, messages } = translator();
      const parts = connectStepper({
        steps: props.steps,
        current: props.current,
        orientation: props.orientation,
        label: props.ariaLabel ?? (attrs['aria-label'] as string | undefined) ?? messages.stepperLabel,
        locale,
        statusLabels: {
          complete: messages.stepComplete,
          current: messages.stepCurrent,
          upcoming: messages.stepUpcoming,
        },
        onStepClick: props.onStepClick && ((index) => props.onStepClick?.(index, props.steps[index]!)),
      });
      const { 'aria-label': _label, ...rest } = attrs;

      return h(
        'ol',
        mergeProps(toPartProps(parts.root, __mkTheme.value), rest),
        props.steps.map((step, index) => {
          const sp = parts.getStep(index);
          const body: VNodeChild[] = [
            h('span', toPartProps(sp.indicator), [sp.state === 'complete' ? checkIcon() : sp.numberText]),
            h('span', toPartProps(sp.content), [
              h('span', toPartProps(sp.label), [
                step.label,
                h('span', toPartProps(sp.status), `, ${sp.statusText}`),
              ]),
              isShown(step.description)
                ? h('span', toPartProps(sp.description), step.description)
                : null,
            ]),
          ];

          return h('li', { key: step.id, ...toPartProps(sp.item) }, [
            sp.interactive ? h('button', toPartProps(sp.step), body) : h('div', toPartProps(sp.step), body),
            sp.showConnector ? h('span', toPartProps(sp.connector)) : null,
          ]);
        })
      );
    };
  },
});
