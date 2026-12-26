import { inject, InjectionToken, signal, type Provider, type WritableSignal } from '@angular/core';
import { createTranslator, type MonokMessages, type MonokTranslator } from '@monok-ui/core';

/** Current translator. Set a new one to change the language while the app runs. */
export const MONOK_I18N = new InjectionToken<WritableSignal<MonokTranslator>>('monok-i18n', {
  providedIn: 'root',
  factory: () => signal(createTranslator('en-US')),
});

/** Supplies the built-in text (placeholders, close buttons) in the reader's language. */
export function provideMonokI18n(locale: string, messages?: Partial<MonokMessages>): Provider {
  return { provide: MONOK_I18N, useFactory: () => signal(createTranslator(locale, messages)) };
}

export function injectMessages(): () => MonokMessages {
  const translator = inject(MONOK_I18N);
  return () => translator().messages;
}
