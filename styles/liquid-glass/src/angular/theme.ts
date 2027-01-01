import { Component, computed, inject, InjectionToken, input, type Signal } from '@angular/core';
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

export const THEME_TOKEN = new InjectionToken<Signal<ThemeValue>>('MONOK_GLASS_THEME');
/** Compatibility alias for migrated components that inject the message translator. */
export const MONOK_I18N = new InjectionToken<Signal<ThemeValue>>('MONOK_GLASS_I18N', {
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
  if (!part || part === 'root') return 'mk-glass-' + scope;
  return 'mk-glass-' + scope + '-' + part;
}

/** Optional theme provider. Components work without it, following `prefers-color-scheme`. */
@Component({
  selector: 'mk-glass-theme',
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
