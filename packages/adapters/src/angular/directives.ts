import { Directive, ElementRef, inject, Input, PLATFORM_ID, TemplateRef, type AfterViewChecked, type OnChanges, type OnDestroy, type OnInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  createPartBinding,
  createPopupBinding,
  createPortal,
  resolveTriggerElement,
  type DomPartProps,
  type PartBinding,
  type PopupOptions,
} from '@monok-ui/dom';

/** Applies the attributes and event handlers of a part to its element. */
@Directive({ selector: '[mkPart]', standalone: true })
export class MkPartDirective implements OnChanges, OnDestroy {
  @Input({ required: true }) mkPart!: DomPartProps;
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  ngOnChanges(): void {
    this.binding.update(this.mkPart);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/** Moves its element to the end of the page. Callers pass optional container attributes. */
@Directive({ selector: '[mkPortal]', standalone: true })
export class MkPortalDirective implements OnInit, OnDestroy {
  /** `exempt` keeps the element reachable while a dialog is open. */
  @Input() mkPortal: '' | 'exempt' = '';
  /** Optional attributes applied to the portal container element. */
  @Input() mkPortalAttributes?: Record<string, string | undefined>;
  protected readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected portal?: ReturnType<typeof createPortal>;

  ngOnInit(): void {
    if (!this.browser) return;
    this.portal = createPortal(this.element.parentElement, {
      exemptFromInert: this.mkPortal === 'exempt',
      attributes: this.mkPortalAttributes,
    });
    this.portal.container.append(this.element);
  }

  ngOnDestroy(): void {
    this.portal?.destroy();
  }
}

/** Positions its element and takes part in the overlay stack while the popup is open. */
@Directive({ selector: '[mkPopup]', standalone: true })
export class MkPopupDirective implements AfterViewChecked, OnDestroy {
  @Input({ required: true }) mkPopup!: () => PopupOptions;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly binding = createPopupBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  ngAfterViewChecked(): void {
    if (this.browser) this.binding.update(this.mkPopup());
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/**
 * Runs a callback each time the surrounding template has rendered. A component's own lifecycle
 * hooks belong to its parent's template, and are skipped when only a signal of the component changed.
 */
@Directive({ selector: '[mkAfterRender]', standalone: true })
export class MkAfterRenderDirective implements AfterViewChecked {
  @Input({ required: true }) mkAfterRender!: () => void;

  ngAfterViewChecked(): void {
    this.mkAfterRender();
  }
}

export interface MkSlotContext {
  /** Closes the surrounding dialog or popover. */
  close: () => void;
  /** The option, menu item, breadcrumb item, or table row being rendered. */
  item: any;
  /** Attributes and events for a custom element, such as a router link: `<a [mkPart]="props">`. */
  props?: any;
  /** Row object for custom table cell templates. */
  row?: any;
  /** Column definition for custom table cell templates. */
  column?: any;
  /** Raw accessor value for custom table cell templates. */
  value?: any;
  /** Zero-based row index for custom table cell templates. */
  index?: number;
}

/**
 * Selectorless base class for named template slots so independent works do not clash on selectors.
 * Derive a work-specific directive with its own prefixed selector (e.g. `ng-template[mkGlassSlot]`).
 */
@Directive()
export class SlotDirectiveBase {
  readonly template = inject<TemplateRef<MkSlotContext>>(TemplateRef);
}

/**
 * Selectorless base class for trigger directives so independent works do not clash on selectors.
 * Derive a work-specific directive with its own prefixed selector (e.g. `[mkGlassTrigger]`).
 */
@Directive()
export class TriggerDirectiveBase implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private target: HTMLElement | null = null;
  private binding: PartBinding | null = null;
  private fallbackApplied = false;

  get element(): HTMLElement {
    return this.target ?? resolveTriggerElement(this.host);
  }

  apply(part: DomPartProps, fallbackAttrs?: Record<string, string>): void {
    this.applyTrigger(part, fallbackAttrs);
  }

  protected applyTrigger(part: DomPartProps, fallbackAttrs?: Record<string, string>): void {
    if (!this.binding) {
      this.target = resolveTriggerElement(this.host);
      this.binding = createPartBinding(this.target);
    }
    if (!this.fallbackApplied && fallbackAttrs) {
      this.fallbackApplied = true;
      for (const [name, value] of Object.entries(fallbackAttrs)) {
        if (!this.target!.hasAttribute(name)) {
          this.target!.setAttribute(name, value);
        }
      }
    }
    // An id the app gave its button wins over the generated one.
    const { id, ...attrs } = part.attrs;
    const keepId = this.target!.id !== '' && this.target!.id !== id;
    this.binding.update(keepId ? { ...part, attrs } : part);
  }

  ngOnDestroy(): void {
    this.binding?.destroy();
  }
}
