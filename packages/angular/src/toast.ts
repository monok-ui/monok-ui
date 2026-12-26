import { Component, computed, ElementRef, inject, Input, numberAttribute, PLATFORM_ID, signal, ViewChild, type OnChanges, type OnDestroy, type OnInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { createToasterControl, EMPTY_TOAST_SNAPSHOT, getToastAction, getToastQueue, type ToastPosition } from '@monok-ui/dom';
import { injectMessages } from './i18n.js';
import { MkIconComponent, MkPartDirective, MkPortalDirective } from './internal/directives.js';

export { toast } from '@monok-ui/dom';
export type { ToastAction, ToastOptions, ToastPosition, ToastPromiseMessages } from '@monok-ui/dom';

/** Shows the toasts created with `toast()`. Render one near the root of the app. */
@Component({
  selector: 'mk-toaster',
  standalone: true,
  imports: [MkIconComponent, MkPartDirective, MkPortalDirective],
  host: { style: 'display: contents' },
  template: `
    <div #viewport mkPortal="exempt" [mkPart]="view().viewport">
      @for (entry of view().entries; track entry.item.id) {
        <div [mkPart]="entry.part">
          <div [mkPart]="view().text">
            <strong>{{ entry.item.title }}{{ entry.item.count > 1 ? ' (' + entry.item.count + ')' : '' }}</strong>
            @if (entry.item.description) {
              <span>{{ entry.item.description }}</span>
            }
          </div>
          @if (entry.action; as action) {
            <button [mkPart]="action.part">{{ action.label }}</button>
          }
          <button [mkPart]="entry.dismiss"><mk-icon name="close" /></button>
        </div>
      }
    </div>
  `,
})
export class MkToasterComponent implements OnInit, OnChanges, OnDestroy {
  /** Corner or edge the toasts stack from. */
  @Input() set position(value: ToastPosition) {
    this.place.set(value);
  }
  /** Most toasts kept on screen. Older ones are dropped. */
  @Input({ transform: numberAttribute }) maxVisible = 3;
  /** Default time on screen, in milliseconds. */
  @Input({ transform: numberAttribute }) durationMs = 4000;

  @ViewChild('viewport', { static: true }) private viewport?: ElementRef<HTMLElement>;
  private readonly place = signal<ToastPosition>('bottom-end');
  private readonly snapshot = signal(EMPTY_TOAST_SNAPSHOT);
  private readonly messages = injectMessages();
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly control = createToasterControl({
    send: (event) => getToastQueue().send(event),
    getViewport: () => this.viewport?.nativeElement ?? null,
  });
  private cleanup: Array<() => void> = [];

  protected readonly view = computed(() => {
    const snapshot = this.snapshot();
    const parts = this.control.connect(snapshot, {
      position: this.place(),
      label: this.messages().notifications,
      dismissLabel: this.messages().dismiss,
    });
    return {
      viewport: parts.viewport,
      text: parts.text,
      entries: snapshot.items.map((item, index) => {
        const action = getToastAction(item.id);
        return {
          item,
          part: parts.getItem(item, index),
          dismiss: parts.getDismissTrigger(item.id),
          action: action && { label: action.label, part: parts.getActionTrigger(item.id, action) },
        };
      }),
    };
  });

  ngOnChanges(): void {
    if (!this.browser) return;
    getToastQueue().patchProps({ maxVisible: this.maxVisible, defaultDurationMs: this.durationMs });
  }

  ngOnInit(): void {
    if (!this.browser) return;
    const queue = getToastQueue();
    this.snapshot.set(queue.getSnapshot());
    this.cleanup = [queue.subscribe((next) => this.snapshot.set(next)), this.control.bind()];
  }

  ngOnDestroy(): void {
    for (const stop of this.cleanup) stop();
  }
}
