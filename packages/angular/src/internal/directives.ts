import { Component, Directive, ElementRef, inject, Input, PLATFORM_ID, TemplateRef, type AfterViewChecked, type OnChanges, type OnDestroy, type OnInit } from '@angular/core';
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

/** Moves its element to the end of the page and keeps the theme of the place it came from. */
@Directive({ selector: '[mkPortal]', standalone: true })
export class MkPortalDirective implements OnInit, OnDestroy {
  /** `exempt` keeps the element reachable while a dialog is open. */
  @Input() mkPortal: '' | 'exempt' = '';
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private portal?: ReturnType<typeof createPortal>;

  ngOnInit(): void {
    if (!this.browser) return;
    this.portal = createPortal(this.element.parentElement, {
      exemptFromInert: this.mkPortal === 'exempt',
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
 * Content for a named place in a component: `<ng-template mkSlot="footer" let-close="close">`.
 */
@Directive({ selector: 'ng-template[mkSlot]', standalone: true })
export class MkSlotDirective {
  @Input({ required: true }) mkSlot!: string;
  readonly template = inject<TemplateRef<MkSlotContext>>(TemplateRef);

  static ngTemplateContextGuard(_: MkSlotDirective, context: unknown): context is MkSlotContext {
    return true;
  }
}

/** Marks the button that opens the surrounding menu, popover or dialog. */
@Directive({ selector: '[mkTrigger]', standalone: true })
export class MkTriggerDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private target: HTMLElement | null = null;
  private binding: PartBinding | null = null;

  get element(): HTMLElement {
    return this.target ?? resolveTriggerElement(this.host);
  }

  apply(part: DomPartProps, scope: string): void {
    if (!this.binding) {
      this.target = resolveTriggerElement(this.host);
      this.binding = createPartBinding(this.target);
      if (!this.target.hasAttribute('data-scope')) {
        this.target.setAttribute('data-scope', scope);
        this.target.setAttribute('data-part', 'trigger');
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

const ICONS = {
  chevron: ['m4.5 6.5 3.5 3.5 3.5-3.5'],
  check: ['m3.5 8.5 3 3 6-7'],
  minus: ['M4 8h8'],
  plus: ['M4 8h8M8 4v8'],
  close: ['m4.5 4.5 7 7m0-7-7 7'],
  info: ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'M8 7.5v3.5M8 5.25h.01'],
  success: ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'm5.5 8.2 1.8 1.8 3.2-3.6'],
  warning: [
    'M7.15 2.75a1 1 0 0 1 1.7 0l5.1 8.85a1 1 0 0 1-.86 1.5H2.91a1 1 0 0 1-.86-1.5l5.1-8.85Z',
    'M8 6.2v3M8 11.1h.01',
  ],
  danger: ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'M8 5v3.5M8 10.9h.01'],
  left: ['m9.5 4.5-3.5 3.5 3.5 3.5'],
  right: ['m6.5 4.5 3.5 3.5-3.5 3.5'],
  calendar: ['M2.75 4.25h10.5v9H2.75zM2.75 7h10.5M5.5 2.5v3M10.5 2.5v3'],
  search: ['M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm3.25-1.25L13.5 13.5'],
  upload: ['M8 10.5v-7m-3 3 3-3 3 3M2.75 10.5v2.75h10.5V10.5'],
  sort: ['m5.5 6.5 2.5-2.5 2.5 2.5', 'm5.5 9.5 2.5 2.5 2.5-2.5'],
  sortAsc: ['m5 9.5 3-3 3 3'],
  sortDesc: ['m5 6.5 3 3 3-3'],
} as const;

export type MkIconName = keyof typeof ICONS;

@Component({
  selector: 'mk-icon',
  standalone: true,
  host: { style: 'display: contents' },
  template: `<svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    @for (d of paths; track d) {
      <path [attr.d]="d" />
    }
  </svg>`,
})
export class MkIconComponent {
  protected paths: readonly string[] = ICONS.check;
  @Input({ required: true }) set name(value: MkIconName) {
    this.paths = ICONS[value];
  }
}
