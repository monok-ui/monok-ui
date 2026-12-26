import { computed, Directive, Input, PLATFORM_ID, inject, signal, type OnDestroy, type OnInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { ColorMode } from '@monok-ui/tokens';
import type { SolidPresetName } from '@monok-ui/design-sculpted-solid/rn';

/** Applies a Design Pack, preset and color mode to an element and everything inside it, including popups. */
@Directive({
  selector: '[monokProvider]',
  standalone: true,
  host: {
    '[attr.data-mk-design]': 'design',
    '[attr.data-mk-preset]': 'preset',
    '[attr.data-mk-mode]': 'resolvedMode()',
    '[attr.mode]': 'null',
  },
})
export class MonokProviderDirective implements OnInit, OnDestroy {
  /** Design Pack id. */
  @Input() design = 'solid';
  /** Color theme inside the Design Pack. */
  @Input() preset: SolidPresetName | (string & {}) = 'crisp';
  /** `system` follows the operating system setting. */
  @Input() set mode(value: ColorMode | 'system') {
    this.requested.set(value);
  }

  private readonly requested = signal<ColorMode | 'system'>('light');
  private readonly system = signal<ColorMode>('light');
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private query?: MediaQueryList;
  private readonly read = () => this.system.set(this.query?.matches ? 'dark' : 'light');

  protected readonly resolvedMode = computed<ColorMode>(() => {
    const mode = this.requested();
    return mode === 'system' ? this.system() : mode;
  });

  ngOnInit(): void {
    if (!this.browser) return;
    this.query = window.matchMedia?.('(prefers-color-scheme: dark)');
    this.read();
    this.query?.addEventListener('change', this.read);
  }

  ngOnDestroy(): void {
    this.query?.removeEventListener('change', this.read);
  }
}
