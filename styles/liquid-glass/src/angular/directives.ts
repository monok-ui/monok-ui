import {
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
  const isRoot = theme !== undefined && (partStr === 'root' || partStr === 'trigger');
  if (isRoot) {
    element.classList.add('mk-glass');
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

/** Drop-in wrapper around `createPartBinding` that also applies prefixed classes and theme attrs. */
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
@Directive({ selector: '[mkGlassPart]', standalone: true })
export class PartDirective implements OnChanges, OnDestroy {
  @Input({ required: true }) mkGlassPart!: DomPartProps;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly theme = injectTheme();
  private readonly binding = createPartBinding(this.element, this.theme);

  ngOnChanges(): void {
    this.binding.update(this.mkGlassPart);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/** Moves its element to `document.body` with the style's prefix class and active theme attributes. */
@Directive({ selector: '[mkGlassPortal]', standalone: true })
export class PortalDirective implements OnInit, OnDestroy {
  @Input() mkGlassPortal: '' | 'exempt' = '';
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly theme = injectTheme();
  private portal?: ReturnType<typeof createPortal>;

  ngOnInit(): void {
    if (!this.browser) return;
    const t = this.theme();
    const attrs: Record<string, string | undefined> = {
      class: 'mk-glass',
      'data-mk-portal': '',
      'data-mode': t.mode,
      'data-preset': t.preset,
    };
    this.portal = createPortal(this.element.parentElement, {
      exemptFromInert: this.mkGlassPortal === 'exempt',
      attributes: attrs,
    });
    this.portal.container.append(this.element);
  }

  ngOnDestroy(): void {
    this.portal?.destroy();
  }
}

/** Positions its element and joins the shared overlay stack while open. */
@Directive({ selector: '[mkGlassPopup]', standalone: true })
export class PopupDirective implements AfterViewChecked, OnDestroy {
  @Input({ required: true }) mkGlassPopup!: () => PopupOptions;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly binding = createPopupBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  ngAfterViewChecked(): void {
    if (this.browser) this.binding.update(this.mkGlassPopup());
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Directive({ selector: '[mkGlassAfterRender]', standalone: true })
export class AfterRenderDirective implements AfterViewChecked {
  @Input({ required: true }) mkGlassAfterRender!: () => void;

  ngAfterViewChecked(): void {
    this.mkGlassAfterRender();
  }
}

@Directive({ selector: 'ng-template[mkGlassSlot]', standalone: true })
export class SlotDirective extends SlotDirectiveBase {
  @Input({ required: true }) mkGlassSlot!: string;

  static ngTemplateContextGuard(_: SlotDirective, context: unknown): context is MkSlotContext {
    return true;
  }
}

@Directive({ selector: '[mkGlassTrigger]', standalone: true })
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
            class: 'mk-glass ' + partClass(scope, 'trigger'),
            ...(t.mode ? { 'data-mode': t.mode } : {}),
            ...(t.preset ? { 'data-preset': t.preset } : {}),
          }
        : typeof scope === 'string'
          ? {}
          : scope;
    this.applyTrigger(part, attrs);
    if (!hadScope && typeof scope === 'string') {
      el.classList.add('mk-glass', partClass(scope, 'trigger'));
      if (t.mode) el.setAttribute('data-mode', t.mode);
      if (t.preset) el.setAttribute('data-preset', t.preset);
    }
  }
}
