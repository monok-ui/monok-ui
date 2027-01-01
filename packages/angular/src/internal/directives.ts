import { Component, Directive, ElementRef, inject, Input, PLATFORM_ID, type OnDestroy, type OnInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { createPortal, type DomPartProps } from '@monok-ui/dom';
import { SlotDirectiveBase, TriggerDirectiveBase, type MkSlotContext } from '@monok-ui/adapters/angular';

export { MkAfterRenderDirective, MkPartDirective, MkPopupDirective, type MkSlotContext } from '@monok-ui/adapters/angular';

const SCOPE_ATTRIBUTES = ['data-mk-design', 'data-mk-preset', 'data-mk-mode'] as const;
const DEFAULT_SCOPE = ['solid', 'crisp', 'light'] as const;

/** Moves its element to the end of the page and keeps the theme of the place it came from. */
@Directive({ selector: '[mkPortal]', standalone: true })
export class MkPortalDirective implements OnInit, OnDestroy {
  /** `exempt` keeps the element reachable while a dialog is open. */
  @Input() mkPortal: '' | 'exempt' = '';
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private portal?: ReturnType<typeof createPortal>;
  private observer?: MutationObserver;

  ngOnInit(): void {
    if (!this.browser) return;
    const origin = this.element.parentElement;
    const doc = origin?.ownerDocument ?? document;
    const scope = origin?.closest('[data-mk-design]') ?? null;
    // A theme on `<html>` or `<body>` already covers the container.
    const inherits = scope ? scope.contains(doc.body) : doc.body.closest('[data-mk-design]') !== null;
    const readAttributes = (): Record<string, string | undefined> => {
      const attrs: Record<string, string | undefined> = { 'data-mk-portal': '' };
      if (!inherits) {
        SCOPE_ATTRIBUTES.forEach((name, index) => {
          attrs[name] = scope ? (scope.getAttribute(name) ?? undefined) : DEFAULT_SCOPE[index]!;
        });
      }
      return attrs;
    };
    this.portal = createPortal(origin, {
      exemptFromInert: this.mkPortal === 'exempt',
      attributes: readAttributes(),
    });
    const container = this.portal.container;
    if (!inherits && scope && typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => {
        const next = readAttributes();
        for (const name of SCOPE_ATTRIBUTES) {
          const value = next[name];
          if (value === undefined) container.removeAttribute(name);
          else container.setAttribute(name, value);
        }
      });
      this.observer.observe(scope, { attributes: true, attributeFilter: [...SCOPE_ATTRIBUTES] });
    }
    container.append(this.element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.portal?.destroy();
  }
}

/**
 * Content for a named place in a component: `<ng-template mkSlot="footer" let-close="close">`.
 */
@Directive({ selector: 'ng-template[mkSlot]', standalone: true })
export class MkSlotDirective extends SlotDirectiveBase {
  @Input({ required: true }) mkSlot!: string;

  static ngTemplateContextGuard(_: MkSlotDirective, context: unknown): context is MkSlotContext {
    return true;
  }
}

/** Marks the button that opens the surrounding menu, popover or dialog. */
@Directive({ selector: '[mkTrigger]', standalone: true })
export class MkTriggerDirective extends TriggerDirectiveBase {
  override apply(part: DomPartProps, scope: string | Record<string, string> = {}): void {
    const attrs = typeof scope === 'string' ? { 'data-scope': scope, 'data-part': 'trigger' } : scope;
    this.applyTrigger(part, attrs);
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
