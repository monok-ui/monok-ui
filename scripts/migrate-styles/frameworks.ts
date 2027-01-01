import fs from 'node:fs';
import path from 'node:path';
import type { StyleConfig } from './config.js';

export function writeReactHelpers(style: StyleConfig, outDir: string): void {
  const dir = path.join(outDir, 'src/react');
  fs.mkdirSync(dir, { recursive: true });
  const p = style.prefix;
  const presetType = style.id === 'glass' ? "'frost' | (string & {})" : "'crisp' | 'matte' | 'warm' | (string & {})";
  const defaultPreset = style.id === 'glass' ? 'frost' : 'crisp';

  // 1. icons.tsx
  fs.writeFileSync(
    path.join(dir, 'icons.tsx'),
    `'use client';

import * as React from 'react';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  Star,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react';

const ICON_PROPS = {
  size: 16,
  strokeWidth: 1.75,
  'aria-hidden': true as const,
  focusable: false as const,
};

export const ChevronIcon = () => <ChevronDown {...ICON_PROPS} />;
export const CheckIcon = () => <Check {...ICON_PROPS} />;
export const MinusIcon = () => <Minus {...ICON_PROPS} />;
export const PlusIcon = () => <Plus {...ICON_PROPS} />;
export const ChevronLeftIcon = () => <ChevronLeft {...ICON_PROPS} />;
export const ChevronRightIcon = () => <ChevronRight {...ICON_PROPS} />;
export const CalendarIcon = () => <Calendar {...ICON_PROPS} />;
export const UploadIcon = () => <Upload {...ICON_PROPS} />;
export const CloseIcon = () => <X {...ICON_PROPS} />;
export const InfoIcon = () => <Info {...ICON_PROPS} />;
export const SuccessIcon = () => <CircleCheck {...ICON_PROPS} />;
export const WarningIcon = () => <TriangleAlert {...ICON_PROPS} />;
export const DangerIcon = () => <CircleAlert {...ICON_PROPS} />;
export const SortIcon = () => <ChevronsUpDown {...ICON_PROPS} />;
export const SortAscIcon = () => <ChevronUp {...ICON_PROPS} />;
export const SortDescIcon = () => <ChevronDown {...ICON_PROPS} />;
export const SearchIcon = () => <Search {...ICON_PROPS} />;
export const SendArrowIcon = () => <ArrowUp size={16} strokeWidth={2.1} aria-hidden={true} focusable={false} />;
export const GripIcon = () => <Menu size={18} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const MoveUpIcon = () => <ChevronUp size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const MoveDownIcon = () => <ChevronDown size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
export const StarIcon = () => <Star size={14} strokeWidth={1.75} aria-hidden={true} focusable={false} />;
`,
    'utf8'
  );

  // 2. types.ts
  fs.writeFileSync(
    path.join(dir, 'types.ts'),
    `export type ColorMode = 'light' | 'dark';
export type PresetName = ${presetType};
export type ButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export const DEFAULT_PRESET = '${defaultPreset}';
`,
    'utf8'
  );

  // 3. theme.tsx
  fs.writeFileSync(
    path.join(dir, 'theme.tsx'),
    `'use client';

import * as React from 'react';
import { toReactProps, type DomPartProps } from '@monok-ui/dom';
import { createStyleTranslator, DEFAULT_MESSAGES, type Messages, type Translator } from '../shared/messages.js';
import type { ColorMode, PresetName } from './types.js';

export type { ColorMode, PresetName, Messages, Translator };
export { DEFAULT_MESSAGES };

export interface ThemeContextValue extends Translator {
  mode?: ColorMode;
  preset?: string;
}

const DEFAULT_TRANSLATOR = createStyleTranslator();
const DEFAULT_THEME: ThemeContextValue = {
  locale: 'en-US',
  direction: 'ltr',
  messages: { ...DEFAULT_MESSAGES },
  t: DEFAULT_TRANSLATOR.t,
};

export const ThemeContext = React.createContext<ThemeContextValue>(DEFAULT_THEME);

export interface ThemeProps {
  /** Force \`light\` or \`dark\`. Omit to follow \`prefers-color-scheme\`. */
  mode?: ColorMode | 'system';
  /** Preset name inside ${style.name}. Omit to use the default preset. */
  preset?: PresetName;
  /** Overrides for built-in English UI text. */
  messages?: Partial<Messages>;
  children: React.ReactNode;
}

/** Optional theme provider. Components work without it, following \`prefers-color-scheme\`. */
export function Theme({ mode, preset, messages, children }: ThemeProps): React.ReactElement {
  const parent = React.useContext(ThemeContext);
  const resolvedMode = mode === 'system' ? undefined : (mode ?? parent.mode);
  const resolvedPreset = preset ?? parent.preset;
  const value = React.useMemo<ThemeContextValue>(() => {
    const mergedOverrides = messages ? { ...parent.messages, ...messages } : parent.messages;
    const translator = createStyleTranslator(mergedOverrides);
    return {
      mode: resolvedMode,
      preset: resolvedPreset,
      locale: 'en-US',
      direction: 'ltr',
      messages: translator.messages,
      t: translator.t,
    };
  }, [resolvedMode, resolvedPreset, messages, parent.messages]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}

/** Computes the prefixed class name for a scope + part. */
export function partClass(scope: string, part?: string): string {
  if (!part || part === 'root') return 'mk-${p}-' + scope;
  return 'mk-${p}-' + scope + '-' + part;
}

/** Adds the style prefix class (and theme root class/attributes for root/popup parts) to a DOM part. */
export function toPartProps(
  part: DomPartProps,
  theme?: ThemeContextValue,
  forceRoot = false
): Record<string, unknown> {
  const base = toReactProps(part);
  const scope = part.attrs['data-scope'];
  const partName = part.attrs['data-part'];
  const scopeStr = typeof scope === 'string' ? scope : undefined;
  const partStr = typeof partName === 'string' ? partName : undefined;
  const isRoot = forceRoot || partStr === 'root' || partStr === 'trigger';
  const classes: string[] = [];
  if (isRoot) classes.push('mk-${p}');
  if (scopeStr) classes.push(partClass(scopeStr, partStr));
  if (typeof base.className === 'string' && base.className) classes.push(base.className);
  if (classes.length > 0) base.className = classes.join(' ');
  if (isRoot && theme) {
    if (theme.mode) base['data-mode'] = theme.mode;
    if (theme.preset) base['data-preset'] = theme.preset;
  }
  return base;
}

/** Returns root attrs (\`className\`, \`data-mode\`, \`data-preset\`, \`data-scope\`, \`data-part\`). */
export function rootAttrs(
  scope: string,
  theme: ThemeContextValue,
  className?: string,
  part = 'root'
): Record<string, unknown> {
  const cls = ['mk-${p}', partClass(scope, part), className].filter(Boolean).join(' ');
  return {
    'data-scope': scope,
    'data-part': part,
    className: cls,
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
}
`,
    'utf8'
  );

  // 4. portal.tsx
  fs.writeFileSync(
    path.join(dir, 'portal.tsx'),
    `'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useHydrated } from '@monok-ui/adapters/react';
import { useTheme } from './theme.js';

export { useHydrated };

const OUT_OF_FLOW: React.CSSProperties = { position: 'absolute', top: 0, insetInlineStart: 0 };

/** Renders into \`document.body\` with the style's prefix class and active theme attributes. */
export function Portal({
  children,
  exemptFromInert,
}: {
  children: React.ReactNode;
  exemptFromInert?: boolean;
}): React.ReactPortal | null {
  const hydrated = useHydrated();
  const theme = useTheme();
  if (!hydrated) return null;
  return createPortal(
    <div
      className="mk-${p}"
      data-mode={theme.mode}
      data-preset={theme.preset}
      data-mk-portal=""
      data-mk-overlay-exempt={exemptFromInert ? '' : undefined}
      style={OUT_OF_FLOW}
    >
      {children}
    </div>,
    document.body
  );
}
`,
    'utf8'
  );

  // 5. trigger.tsx
  fs.writeFileSync(
    path.join(dir, 'trigger.tsx'),
    `'use client';

import * as React from 'react';
import { TriggerSlot as AdapterTriggerSlot } from '@monok-ui/adapters/react';
import { partClass, useTheme } from './theme.js';

export interface TriggerSlotProps extends React.HTMLAttributes<HTMLElement> {
  element: React.ReactNode;
  scope: string;
}

/**
 * Turns the caller's own button into the trigger instead of wrapping it in a second one.
 * Plain text and non-interactive elements get a real \`<button>\` around them.
 */
export const TriggerSlot = React.forwardRef<HTMLElement, TriggerSlotProps>(function TriggerSlot(
  { element, scope, className, ...own },
  ref
) {
  const theme = useTheme();
  const mergedClass = ['mk-${p}', partClass(scope, 'trigger'), className].filter(Boolean).join(' ');
  const fallbackAttrs: Record<string, string | undefined> = {
    'data-scope': scope,
    'data-part': 'trigger',
    class: mergedClass,
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
  const cleanFallback: Record<string, string> = {};
  for (const [k, v] of Object.entries(fallbackAttrs)) {
    if (v !== undefined) cleanFallback[k] = v;
  }
  return (
    <AdapterTriggerSlot
      ref={ref}
      element={element}
      fallbackAttrs={cleanFallback}
      className={className}
      {...own}
    />
  );
});
`,
    'utf8'
  );

  // 6. parts.tsx
  fs.writeFileSync(
    path.join(dir, 'parts.tsx'),
    `'use client';

import * as React from 'react';
import type { DomPartProps, FieldParts, ToggleParts } from '@monok-ui/dom';
import { isShown } from '@monok-ui/adapters/react';
import { CheckIcon } from './icons.js';
import { partClass, toPartProps } from './theme.js';

export function FieldLabel({ parts, label }: { parts: FieldParts; label: React.ReactNode }) {
  return isShown(label) ? <label {...toPartProps(parts.label)}>{label}</label> : null;
}

export function FieldMessages({
  parts,
  error,
  description,
}: {
  parts: FieldParts;
  error: React.ReactNode;
  description: React.ReactNode;
}) {
  return (
    <>
      {isShown(error) ? <span {...toPartProps(parts.error)}>{error}</span> : null}
      {isShown(description) ? <span {...toPartProps(parts.description)}>{description}</span> : null}
    </>
  );
}

export function ToggleText({
  parts,
  label,
  description,
}: {
  parts: ToggleParts;
  label: React.ReactNode;
  description: React.ReactNode;
}) {
  if (!isShown(label) && !isShown(description)) return null;
  return (
    <span {...toPartProps(parts.text)}>
      <FieldLabel parts={parts} label={label} />
      {isShown(description) ? <span {...toPartProps(parts.description)}>{description}</span> : null}
    </span>
  );
}

export function OptionRow({
  part,
  item,
  selected,
}: {
  part: DomPartProps;
  item: { label: string; icon?: React.ReactNode; description?: React.ReactNode };
  selected: boolean;
}) {
  return (
    <div {...toPartProps(part)}>
      {item.icon}
      <span data-scope="field" data-part="text" className={partClass('field', 'text')}>
        <span>{item.label}</span>
        {isShown(item.description) ? (
          <span data-scope="field" data-part="description" className={partClass('field', 'description')}>
            {item.description}
          </span>
        ) : null}
      </span>
      <span data-scope="select" data-part="check" className={partClass('select', 'check')}>
        {selected ? <CheckIcon /> : null}
      </span>
    </div>
  );
}
`,
    'utf8'
  );
}

export function writeVueHelpers(style: StyleConfig, outDir: string): void {
  const dir = path.join(outDir, 'src/vue');
  fs.mkdirSync(dir, { recursive: true });
  const p = style.prefix;
  const presetType = style.id === 'glass' ? "'frost' | (string & {})" : "'crisp' | 'matte' | 'warm' | (string & {})";

  // 1. types.ts
  fs.writeFileSync(
    path.join(dir, 'types.ts'),
    `export type ColorMode = 'light' | 'dark';
export type PresetName = ${presetType};
export type ButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
`,
    'utf8'
  );

  // 2. icons.ts
  fs.writeFileSync(
    path.join(dir, 'icons.ts'),
    `import { h, type VNode } from 'vue';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  Star,
  TriangleAlert,
  Upload,
  X,
} from '@lucide/vue';

const ICON_PROPS = {
  size: 16,
  strokeWidth: 1.75,
  'aria-hidden': 'true',
  focusable: 'false',
};

const icon = (comp: unknown, extra?: Record<string, unknown>): VNode =>
  h(comp as Parameters<typeof h>[0], extra ? { ...ICON_PROPS, ...extra } : ICON_PROPS);

export const chevronIcon = () => icon(ChevronDown);
export const checkIcon = () => icon(Check);
export const minusIcon = () => icon(Minus);
export const plusIcon = () => icon(Plus);
export const closeIcon = () => icon(X);
export const infoIcon = () => icon(Info);
export const successIcon = () => icon(CircleCheck);
export const warningIcon = () => icon(TriangleAlert);
export const dangerIcon = () => icon(CircleAlert);
export const chevronLeftIcon = () => icon(ChevronLeft);
export const chevronRightIcon = () => icon(ChevronRight);
export const calendarIcon = () => icon(Calendar);
export const searchIcon = () => icon(Search);
export const uploadIcon = () => icon(Upload);
export const sortIcon = () => icon(ChevronsUpDown);
export const sortAscIcon = () => icon(ChevronUp);
export const sortDescIcon = () => icon(ChevronDown);
export const sendArrowIcon = () => icon(ArrowUp, { strokeWidth: 2.1 });
export const gripIcon = () => icon(Menu, { size: 18 });
export const moveUpIcon = () => icon(ChevronUp, { size: 14 });
export const moveDownIcon = () => icon(ChevronDown, { size: 14 });
export const starIcon = () => icon(Star, { size: 14 });
`,
    'utf8'
  );

  // 3. theme.ts
  fs.writeFileSync(
    path.join(dir, 'theme.ts'),
    `import {
  computed,
  defineComponent,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue';
import { toVueProps, type DomPartProps } from '@monok-ui/dom';
import { createStyleTranslator, DEFAULT_MESSAGES, type Messages, type Translator } from '../shared/messages.js';
import type { ColorMode, PresetName } from './types.js';

export type { ColorMode, PresetName, Messages, Translator };
export { DEFAULT_MESSAGES };

export interface ThemeContextValue extends Translator {
  mode?: ColorMode;
  preset?: string;
}

const DEFAULT_TRANSLATOR = createStyleTranslator();
const DEFAULT_THEME: ThemeContextValue = {
  locale: 'en-US',
  direction: 'ltr',
  messages: { ...DEFAULT_MESSAGES },
  t: DEFAULT_TRANSLATOR.t,
};

export const THEME_KEY: InjectionKey<ComputedRef<ThemeContextValue>> = Symbol('monok-${p}-theme');

export function useTheme(): ComputedRef<ThemeContextValue> {
  return inject(THEME_KEY, computed(() => DEFAULT_THEME));
}

export function useMessages(): () => Messages {
  const theme = useTheme();
  return () => theme.value.messages;
}

export function useTranslator(): () => Translator {
  const theme = useTheme();
  return () => theme.value;
}

/** Optional theme provider. Components work without it, following \`prefers-color-scheme\`. */
export const Theme = defineComponent({
  name: 'Theme',
  props: {
    mode: { type: String as PropType<ColorMode | 'system'>, default: undefined },
    preset: { type: String as PropType<PresetName>, default: undefined },
    messages: { type: Object as PropType<Partial<Messages>>, default: undefined },
  },
  setup(props, { slots }) {
    const parent = useTheme();
    const value = computed<ThemeContextValue>(() => {
      const resolvedMode = props.mode === 'system' ? undefined : (props.mode ?? parent.value.mode);
      const resolvedPreset = props.preset ?? parent.value.preset;
      const merged = props.messages ? { ...parent.value.messages, ...props.messages } : parent.value.messages;
      const translator = createStyleTranslator(merged);
      return {
        mode: resolvedMode,
        preset: resolvedPreset,
        locale: 'en-US',
        direction: 'ltr',
        messages: translator.messages,
        t: translator.t,
      };
    });
    provide(THEME_KEY, value);
    return () => slots.default?.();
  },
});

export function partClass(scope: string, part?: string): string {
  if (!part || part === 'root') return 'mk-${p}-' + scope;
  return 'mk-${p}-' + scope + '-' + part;
}

export function toPartProps(
  part: DomPartProps,
  theme?: ThemeContextValue,
  forceRoot = false
): Record<string, unknown> {
  const base = toVueProps(part);
  const scope = part.attrs['data-scope'];
  const partName = part.attrs['data-part'];
  const scopeStr = typeof scope === 'string' ? scope : undefined;
  const partStr = typeof partName === 'string' ? partName : undefined;
  const isRoot = forceRoot || partStr === 'root' || partStr === 'trigger';
  const classes: string[] = [];
  if (isRoot) classes.push('mk-${p}');
  if (scopeStr) classes.push(partClass(scopeStr, partStr));
  if (typeof base.class === 'string' && base.class) classes.push(base.class);
  if (classes.length > 0) base.class = classes.join(' ');
  if (isRoot && theme) {
    if (theme.mode) base['data-mode'] = theme.mode;
    if (theme.preset) base['data-preset'] = theme.preset;
  }
  return base;
}

export function rootAttrs(
  scope: string,
  theme: ThemeContextValue,
  part = 'root'
): Record<string, unknown> {
  return {
    'data-scope': scope,
    'data-part': part,
    class: 'mk-${p} ' + partClass(scope, part),
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
}
`,
    'utf8'
  );

  // 4. overlay.ts
  fs.writeFileSync(
    path.join(dir, 'overlay.ts'),
    `import { defineComponent, h, type PropType, type VNode } from 'vue';
import type { FloatingAlign, FloatingSide } from '@monok-ui/core';
import {
  Portal as AdapterPortal,
  renderTrigger as adapterRenderTrigger,
  type ElementSlot,
} from '@monok-ui/adapters/vue';
import { partClass, useTheme } from './theme.js';

export const sideProp = {
  type: String as PropType<FloatingSide>,
} as const;
export const alignProp = {
  type: String as PropType<FloatingAlign>,
} as const;

/** Renders into \`document.body\` with the style's prefix class and active theme attributes. */
export const Portal = defineComponent({
  name: 'Portal',
  props: { exemptFromInert: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const theme = useTheme();
    return () =>
      h(
        AdapterPortal,
        {
          exemptFromInert: props.exemptFromInert,
          attributes: {
            class: 'mk-${p}',
            'data-mode': theme.value.mode,
            'data-preset': theme.value.preset,
            'data-mk-portal': '',
          },
        },
        slots.default
      );
  },
});

export function renderTrigger(
  nodes: VNode[] | undefined,
  scope: string,
  own: Record<string, unknown>,
  target: ElementSlot
): VNode {
  const theme = useTheme();
  return adapterRenderTrigger(nodes, own, target, {
    'data-scope': scope,
    'data-part': 'trigger',
    class: 'mk-${p} ' + partClass(scope, 'trigger'),
    ...(theme.value.mode ? { 'data-mode': theme.value.mode } : {}),
    ...(theme.value.preset ? { 'data-preset': theme.value.preset } : {}),
  });
}
`,
    'utf8'
  );

  // 5. render.ts
  fs.writeFileSync(
    path.join(dir, 'render.ts'),
    `import { h, type Slot, type VNode, type VNodeChild } from 'vue';
import type { DomPartProps, FieldParts } from '@monok-ui/dom';
import { isShown, type SlotContent } from '@monok-ui/adapters/vue';
import { checkIcon } from './icons.js';
import { partClass, toPartProps } from './theme.js';

export { isShown, type SlotContent };
export {
  chevronIcon,
  checkIcon,
  minusIcon,
  plusIcon,
  closeIcon,
  infoIcon,
  successIcon,
  warningIcon,
  dangerIcon,
  chevronLeftIcon,
  chevronRightIcon,
  calendarIcon,
  searchIcon,
  uploadIcon,
  sortIcon,
  sortAscIcon,
  sortDescIcon,
  sendArrowIcon,
  gripIcon,
  moveUpIcon,
  moveDownIcon,
  starIcon,
} from './icons.js';

export function slotOr(slot: Slot | undefined, fallback?: SlotContent): SlotContent {
  const content = slot?.();
  return content && isShown(content) ? content : fallback;
}

export function fieldLabel(parts: FieldParts, label: SlotContent): VNode | null {
  return isShown(label) ? h('label', toPartProps(parts.label), [label]) : null;
}

export function fieldMessages(
  parts: FieldParts,
  error: SlotContent,
  description: SlotContent
): Array<VNode | null> {
  return [
    isShown(error) ? h('span', toPartProps(parts.error), [error]) : null,
    isShown(description) ? h('span', toPartProps(parts.description), [description]) : null,
  ];
}

export interface OptionContent {
  value: string;
  label: string;
  description?: string;
}

export function optionRow<T extends OptionContent>(
  part: DomPartProps,
  item: T,
  selected: boolean,
  iconSlot: ((scope: { item: T }) => VNodeChild) | undefined
): VNode {
  return h('div', { key: item.value, ...toPartProps(part) }, [
    iconSlot?.({ item }),
    h('span', { 'data-scope': 'field', 'data-part': 'text', class: partClass('field', 'text') }, [
      h('span', item.label),
      item.description
        ? h('span', { 'data-scope': 'field', 'data-part': 'description', class: partClass('field', 'description') }, item.description)
        : null,
    ]),
    h('span', { 'data-scope': 'select', 'data-part': 'check', class: partClass('select', 'check') }, [
      selected ? checkIcon() : null,
    ]),
  ]);
}
`,
    'utf8'
  );
}

export function writeAngularHelpers(style: StyleConfig, outDir: string): void {
  const dir = path.join(outDir, 'src/angular');
  fs.mkdirSync(dir, { recursive: true });
  const p = style.prefix;
  const P = style.pascalPrefix;
  const presetType = style.id === 'glass' ? "'frost' | (string & {})" : "'crisp' | 'matte' | 'warm' | (string & {})";

  // 1. types.ts
  fs.writeFileSync(
    path.join(dir, 'types.ts'),
    `export type ColorMode = 'light' | 'dark';
export type PresetName = ${presetType};
export type ButtonVariant = 'primary' | 'ink' | 'surface' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
`,
    'utf8'
  );

  // 2. theme.ts
  fs.writeFileSync(
    path.join(dir, 'theme.ts'),
    `import { Component, computed, inject, InjectionToken, input, type Signal } from '@angular/core';
import { createStyleTranslator, DEFAULT_MESSAGES, type Messages } from '../shared/messages.js';
import type { ColorMode, PresetName } from './types.js';

export type { ColorMode, PresetName, Messages };
export { DEFAULT_MESSAGES };

export interface ThemeValue {
  mode?: ColorMode;
  preset?: string;
  locale: string;
  direction: 'ltr' | 'rtl';
  messages: Messages;
  t: (key: keyof Messages, params?: Readonly<Record<string, string | number>>) => string;
}

const DEFAULT_TRANSLATOR = createStyleTranslator();
const DEFAULT_THEME: ThemeValue = {
  locale: 'en-US',
  direction: 'ltr',
  messages: { ...DEFAULT_MESSAGES },
  t: DEFAULT_TRANSLATOR.t,
};

export const THEME_TOKEN = new InjectionToken<Signal<ThemeValue>>('MONOK_${P.toUpperCase()}_THEME');
/** Compatibility alias for migrated components that inject the message translator. */
export const MONOK_I18N = new InjectionToken<Signal<ThemeValue>>('MONOK_${P.toUpperCase()}_I18N', {
  providedIn: 'root',
  factory: () => inject(THEME_TOKEN, { optional: true }) ?? computed(() => DEFAULT_THEME),
});

export function injectTheme(): Signal<ThemeValue> {
  return inject(THEME_TOKEN, { optional: true }) ?? computed(() => DEFAULT_THEME);
}

export function injectMessages(): () => Messages {
  const theme = injectTheme();
  return () => theme().messages;
}

export function partClass(scope: string, part?: string): string {
  if (!part || part === 'root') return 'mk-${p}-' + scope;
  return 'mk-${p}-' + scope + '-' + part;
}

/** Optional theme provider. Components work without it, following \`prefers-color-scheme\`. */
@Component({
  selector: 'mk-${p}-theme',
  standalone: true,
  host: { style: 'display: contents' },
  template: '<ng-content />',
  providers: [
    {
      provide: THEME_TOKEN,
      useFactory: () => {
        const comp = inject(Theme);
        return comp.value;
      },
    },
  ],
})
export class Theme {
  readonly mode = input<ColorMode | 'system' | undefined>(undefined);
  readonly preset = input<PresetName | undefined>(undefined);
  readonly messages = input<Partial<Messages> | undefined>(undefined);
  private readonly parent = inject(THEME_TOKEN, { optional: true, skipSelf: true });

  readonly value: Signal<ThemeValue> = computed(() => {
    const parentVal = this.parent?.() ?? DEFAULT_THEME;
    const reqMode = this.mode();
    const resolvedMode = reqMode === 'system' ? undefined : (reqMode ?? parentVal.mode);
    const resolvedPreset = this.preset() ?? parentVal.preset;
    const overrides = this.messages();
    const merged = overrides ? { ...parentVal.messages, ...overrides } : parentVal.messages;
    const translator = createStyleTranslator(merged);
    return {
      mode: resolvedMode,
      preset: resolvedPreset,
      locale: 'en-US',
      direction: 'ltr',
      messages: translator.messages,
      t: translator.t,
    };
  });
}
`,
    'utf8'
  );

  // 3. host.ts
  fs.writeFileSync(
    path.join(dir, 'host.ts'),
    `import { Directive, Input } from '@angular/core';
import { FieldComponent as AdapterFieldComponent } from '@monok-ui/adapters/angular';

@Directive()
export abstract class FieldComponent<TSnapshot, TEvent, TProps, TValue> extends AdapterFieldComponent<
  TSnapshot,
  TEvent,
  TProps,
  TValue
> {
  @Input() override id?: string;
  @Input() override name?: string;
  @Input() override label?: string;
  @Input() override description?: string;
  @Input('aria-label') override ariaLabel?: string;
  @Input('aria-labelledby') override ariaLabelledBy?: string;
  @Input('aria-describedby') override ariaDescribedBy?: string;
}
`,
    'utf8'
  );

  // 4. icons.ts
  fs.writeFileSync(
    path.join(dir, 'icons.ts'),
    `import { Component, Input } from '@angular/core';
import {
  LucideArrowUp,
  LucideCalendar,
  LucideCheck,
  LucideChevronDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronUp,
  LucideChevronsUpDown,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideInfo,
  LucideMenu,
  LucideMinus,
  LucidePlus,
  LucideSearch,
  LucideStar,
  LucideTriangleExclamationPoint,
  LucideUpload,
  LucideX,
  type LucideIconData,
} from '@lucide/angular';

const ICONS = {
  chevron: LucideChevronDown.icon,
  check: LucideCheck.icon,
  minus: LucideMinus.icon,
  plus: LucidePlus.icon,
  close: LucideX.icon,
  info: LucideInfo.icon,
  success: LucideCircleCheck.icon,
  warning: LucideTriangleExclamationPoint.icon,
  danger: LucideCircleExclamationPoint.icon,
  left: LucideChevronLeft.icon,
  right: LucideChevronRight.icon,
  calendar: LucideCalendar.icon,
  search: LucideSearch.icon,
  upload: LucideUpload.icon,
  sort: LucideChevronsUpDown.icon,
  sortAsc: LucideChevronUp.icon,
  sortDesc: LucideChevronDown.icon,
  send: LucideArrowUp.icon,
  grip: LucideMenu.icon,
  star: LucideStar.icon,
} as const satisfies Record<string, LucideIconData>;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'mk-${p}-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  host: { style: 'display: contents' },
  // monok-graphic: @lucide/angular renders icons on an <svg [lucideIcon]> host element
  template: '<svg [lucideIcon]="iconData" [size]="size" [strokeWidth]="strokeWidth" aria-hidden="true" focusable="false"></svg>',
})
export class Icon {
  protected iconData: LucideIconData = ICONS.check;
  @Input() size = 16;
  @Input() strokeWidth = 1.75;
  @Input({ required: true }) set name(value: IconName) {
    this.iconData = ICONS[value];
  }
}
`,
    'utf8'
  );

  // 5. directives.ts
  fs.writeFileSync(
    path.join(dir, 'directives.ts'),
    `import {
  Directive,
  ElementRef,
  inject,
  Input,
  PLATFORM_ID,
  type AfterViewChecked,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  createPartBinding as rawCreatePartBinding,
  createPopupBinding,
  createPortal,
  type DomPartProps,
  type PartBinding,
  type PopupOptions,
} from '@monok-ui/dom';
import { SlotDirectiveBase, TriggerDirectiveBase, type MkSlotContext } from '@monok-ui/adapters/angular';
import { injectTheme, partClass, type ThemeValue } from './theme.js';

export type { MkSlotContext };
export { Icon, type IconName } from './icons.js';

/** Applies attributes, events, prefixed class, and theme attrs (on root/trigger) to an element. */
export function applyStylePart(
  element: HTMLElement,
  part: DomPartProps,
  theme?: ThemeValue
): void {
  const scope = part.attrs['data-scope'];
  const partName = part.attrs['data-part'];
  const scopeStr = typeof scope === 'string' ? scope : undefined;
  const partStr = typeof partName === 'string' ? partName : undefined;
  const isRoot = partStr === 'root' || partStr === 'trigger';
  if (isRoot) {
    element.classList.add('mk-${p}');
    if (theme) {
      if (theme.mode) element.setAttribute('data-mode', theme.mode);
      else element.removeAttribute('data-mode');
      if (theme.preset) element.setAttribute('data-preset', theme.preset);
      else element.removeAttribute('data-preset');
    }
  }
  if (scopeStr) {
    element.classList.add(partClass(scopeStr, partStr));
  }
}

/** Drop-in wrapper around \`createPartBinding\` that also applies prefixed classes and theme attrs. */
export function createPartBinding(element: HTMLElement, theme?: () => ThemeValue): PartBinding {
  const inner = rawCreatePartBinding(element);
  return {
    update(part: DomPartProps): void {
      inner.update(part);
      applyStylePart(element, part, theme?.());
    },
    destroy(): void {
      inner.destroy();
    },
  };
}

/** Applies attributes, events, prefixed class, and theme attrs (on root/trigger) for a DOM part. */
@Directive({ selector: '[mk${P}Part]', standalone: true })
export class PartDirective implements OnChanges, OnDestroy {
  @Input({ required: true }) mk${P}Part!: DomPartProps;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly theme = injectTheme();
  private readonly binding = createPartBinding(this.element, this.theme);

  ngOnChanges(): void {
    this.binding.update(this.mk${P}Part);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/** Moves its element to \`document.body\` with the style's prefix class and active theme attributes. */
@Directive({ selector: '[mk${P}Portal]', standalone: true })
export class PortalDirective implements OnInit, OnDestroy {
  @Input() mk${P}Portal: '' | 'exempt' = '';
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly theme = injectTheme();
  private portal?: ReturnType<typeof createPortal>;

  ngOnInit(): void {
    if (!this.browser) return;
    const t = this.theme();
    const attrs: Record<string, string | undefined> = {
      class: 'mk-${p}',
      'data-mk-portal': '',
      'data-mode': t.mode,
      'data-preset': t.preset,
    };
    this.portal = createPortal(this.element.parentElement, {
      exemptFromInert: this.mk${P}Portal === 'exempt',
      attributes: attrs,
    });
    this.portal.container.append(this.element);
  }

  ngOnDestroy(): void {
    this.portal?.destroy();
  }
}

/** Positions its element and joins the shared overlay stack while open. */
@Directive({ selector: '[mk${P}Popup]', standalone: true })
export class PopupDirective implements AfterViewChecked, OnDestroy {
  @Input({ required: true }) mk${P}Popup!: () => PopupOptions;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly binding = createPopupBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  ngAfterViewChecked(): void {
    if (this.browser) this.binding.update(this.mk${P}Popup());
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Directive({ selector: '[mk${P}AfterRender]', standalone: true })
export class AfterRenderDirective implements AfterViewChecked {
  @Input({ required: true }) mk${P}AfterRender!: () => void;

  ngAfterViewChecked(): void {
    this.mk${P}AfterRender();
  }
}

@Directive({ selector: 'ng-template[mk${P}Slot]', standalone: true })
export class SlotDirective extends SlotDirectiveBase {
  @Input({ required: true }) mk${P}Slot!: string;

  static ngTemplateContextGuard(_: SlotDirective, context: unknown): context is MkSlotContext {
    return true;
  }
}

@Directive({ selector: '[mk${P}Trigger]', standalone: true })
export class TriggerDirective extends TriggerDirectiveBase {
  private readonly theme = injectTheme();
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  override apply(part: DomPartProps, scope: string | Record<string, string> = {}): void {
    const t = this.theme();
    const el = this.element;
    const isComponentHost = this.hostEl !== el && this.hostEl.tagName.startsWith('MK-');
    const hadScope = isComponentHost || el.hasAttribute('data-scope');
    const attrs: Record<string, string> =
      !isComponentHost && typeof scope === 'string'
        ? {
            'data-scope': scope,
            'data-part': 'trigger',
            class: 'mk-${p} ' + partClass(scope, 'trigger'),
            ...(t.mode ? { 'data-mode': t.mode } : {}),
            ...(t.preset ? { 'data-preset': t.preset } : {}),
          }
        : typeof scope === 'string'
          ? {}
          : scope;
    this.applyTrigger(part, attrs);
    if (!hadScope && typeof scope === 'string') {
      el.classList.add('mk-${p}', partClass(scope, 'trigger'));
      if (t.mode) el.setAttribute('data-mode', t.mode);
      if (t.preset) el.setAttribute('data-preset', t.preset);
    }
  }
}
`,
    'utf8'
  );
}

export function writeRnHelpers(rootDir: string, style: StyleConfig, outDir: string): void {
  const dir = path.join(outDir, 'src/react-native');
  fs.mkdirSync(dir, { recursive: true });

  // 1. icons.tsx using lucide-react-native
  fs.writeFileSync(
    path.join(dir, 'icons.tsx'),
    `import React from 'react';
import {
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Info,
  Menu,
  Minus,
  Plus,
  Search,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react-native';

interface IconProps {
  color: unknown;
  size?: number;
}

const col = (c: unknown): string | undefined => (typeof c === 'string' ? c : undefined);

export function CheckIcon({ color, size = 14 }: IconProps) {
  return <Check color={col(color)} size={size} strokeWidth={2} />;
}
export function MinusIcon({ color, size = 14 }: IconProps) {
  return <Minus color={col(color)} size={size} strokeWidth={2} />;
}
export function CrossIcon({ color, size = 14 }: IconProps) {
  return <X color={col(color)} size={size} strokeWidth={2} />;
}
export function PlusIcon({ color, size = 14 }: IconProps) {
  return <Plus color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronDownIcon({ color, size = 14 }: IconProps) {
  return <ChevronDown color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronUpIcon({ color, size = 14 }: IconProps) {
  return <ChevronUp color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronRightIcon({ color, size = 14 }: IconProps) {
  return <ChevronRight color={col(color)} size={size} strokeWidth={2} />;
}
export function ChevronLeftIcon({ color, size = 14 }: IconProps) {
  return <ChevronLeft color={col(color)} size={size} strokeWidth={2} />;
}
export function SearchIcon({ color, size = 15 }: IconProps) {
  return <Search color={col(color)} size={size} strokeWidth={1.8} />;
}
export function CalendarIcon({ color, size = 16 }: IconProps) {
  return <Calendar color={col(color)} size={size} strokeWidth={1.6} />;
}
export function UploadIcon({ color, size = 20 }: IconProps) {
  return <Upload color={col(color)} size={size} strokeWidth={1.8} />;
}
export function InfoIcon({ color, size = 16 }: IconProps) {
  return <Info color={col(color)} size={size} strokeWidth={1.8} />;
}
export function WarningIcon({ color, size = 16 }: IconProps) {
  return <TriangleAlert color={col(color)} size={size} strokeWidth={1.8} />;
}
export function SortIcon({ color, size = 12 }: IconProps & { direction?: 'asc' | 'desc' | null }) {
  return <ChevronsUpDown color={col(color)} size={size} strokeWidth={1.8} />;
}
export function SendArrowIcon({ color, size = 16 }: IconProps) {
  return <ArrowUp color={col(color)} size={size} strokeWidth={2} />;
}
export function GripIcon({ color, size = 20 }: IconProps) {
  return <Menu color={col(color)} size={size} strokeWidth={1.8} />;
}
`,
    'utf8'
  );

  // 2. design.ts (local copy)
  fs.copyFileSync(path.join(rootDir, 'packages/react-native/src/design.ts'), path.join(dir, 'design.ts'));

  // 3. runtime.ts
  fs.copyFileSync(path.join(rootDir, 'packages/react-native/src/runtime.ts'), path.join(dir, 'runtime.ts'));

  // 4. look.ts
  const look = fs
    .readFileSync(path.join(rootDir, 'packages/react-native/src/internal/look.ts'), 'utf8')
    .replace("'../provider.js'", "'./provider.js'");
  fs.writeFileSync(path.join(dir, 'look.ts'), look, 'utf8');

  // 5. provider.tsx (merged with style's own native design, exported as Theme too)
  let provider = fs.readFileSync(path.join(rootDir, 'packages/react-native/src/provider.tsx'), 'utf8');
  const designImport =
    style.id === 'glass'
      ? `import { liquidGlass } from '../shared/rn-design.js';\nconst defaultNativeDesign: NativeDesign = liquidGlass();`
      : `import { solidNativeDesign, type SolidPresetName } from '../shared/rn-design.js';\nconst defaultNativeDesign: NativeDesign = solidNativeDesign;`;
  provider = provider
    .replace(
      "import { createTranslator, type MonokMessages } from '@monok-ui/core';",
      "import { createStyleTranslator, DEFAULT_MESSAGES as STYLE_DEFAULT_MESSAGES, type Messages as MonokMessages } from '../shared/messages.js';"
    )
    .replaceAll('solidNativeDesign', 'defaultNativeDesign')
    .replace(
      "import { defaultNativeDesign, type SolidPresetName } from '@monok-ui/styles/rn';",
      designImport
    )
    .replaceAll("createTranslator(locale, overrides).messages", 'createStyleTranslator(overrides).messages')
    .replaceAll("createTranslator('en-US').messages", 'STYLE_DEFAULT_MESSAGES')
    .replaceAll("preset?: SolidPresetName | (string & {});", style.id === 'glass' ? "preset?: 'frost' | (string & {});" : "preset?: SolidPresetName | (string & {});")
    .replaceAll("design = defaultNativeDesign,", "design = defaultNativeDesign,")
    .replaceAll("preset: 'crisp',", `preset: '${style.id === 'glass' ? 'frost' : 'crisp'}',`)
    .replaceAll("resolveTokens('crisp', 'light')", `resolveTokens('${style.id === 'glass' ? 'frost' : 'crisp'}', 'light')`)
    .replaceAll("design: 'solid',", `design: '${style.id}',`);
  provider = provider.replace(
    /export function useMonokNative/,
    `/** Style-scoped Theme provider (alias of MonokNativeProvider). */\nexport const Theme = MonokNativeProvider;\nexport type ThemeProps = MonokNativeProviderProps;\n\nexport function useMonokNative`
  );
  // Keep locale prop typed cleanly as optional unused compat
  provider = provider.replace(
    'const messages = useMemo(() => createStyleTranslator(overrides).messages, [locale, overrides]);',
    'void locale;\n  const messages = useMemo(() => createStyleTranslator(overrides).messages, [overrides]);'
  );
  fs.writeFileSync(path.join(dir, 'provider.tsx'), provider, 'utf8');
}
