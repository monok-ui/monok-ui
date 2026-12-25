import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createNotificationInboxMachine,
  createStreamingBufferMachine,
  type InboxFilter,
  type NotificationItem,
} from '@monok-ui/core';

@Component({
  selector: 'mk-notification-inbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [attr.aria-label]="ariaLabel" data-scope="notification-inbox" data-part="root">
      <header data-part="header">
        <div role="tablist" data-part="tabs">
          @for (tab of tabs; track tab) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="snapshot.filter === tab"
              data-part="tab"
              (click)="setFilter(tab)"
            >
              {{ tab === 'unread' ? 'Unread (' + snapshot.unreadCount + ')' : tab }}
            </button>
          }
        </div>
        @if (snapshot.unreadCount > 0) {
          <button type="button" data-part="mark-all" (click)="markAllRead()">Mark all read</button>
        }
      </header>
      @if (snapshot.visibleItems.length === 0) {
        <p data-part="empty">{{ emptyLabel }}</p>
      } @else {
        <ul data-part="list">
          @for (item of snapshot.visibleItems; track item.id) {
            <li data-part="item" [attr.data-read]="item.read ? 'true' : 'false'">
              <span data-part="title">{{ item.title }}</span>
              <button type="button" data-part="archive" (click)="archive(item.id)">Archive</button>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class MkNotificationInboxComponent implements OnDestroy {
  readonly tabs: readonly InboxFilter[] = ['all', 'unread', 'archived'];
  @Input() ariaLabel = 'Notifications';
  @Input() emptyLabel = 'You are all caught up.';
  @Input() set items(v: NotificationItem[]) {
    for (const item of v) {
      this.machine.send({ type: 'ADD_ITEM', item });
    }
  }
  @Output() unreadCountChange = new EventEmitter<number>();

  private readonly machine = createNotificationInboxMachine({
    onUnreadCountChange: (count) => this.unreadCountChange.emit(count),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  setFilter(filter: InboxFilter): void {
    this.machine.send({ type: 'SET_FILTER', filter });
  }

  markAllRead(): void {
    this.machine.send({ type: 'MARK_ALL_READ' });
  }

  archive(id: string): void {
    this.machine.send({ type: 'ARCHIVE', id });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-buffered-streaming-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-scope="streaming-text" data-part="root" [attr.data-streaming]="snapshot.isStreaming ? 'true' : null">
      {{ snapshot.renderedText }}
    </span>
  `,
})
export class MkBufferedStreamingTextComponent implements OnDestroy {
  @Input() set reducedMotion(v: boolean) {
    this.machine.patchProps({ reducedMotion: v });
  }
  @Input() set text(v: string) {
    this.machine.send({ type: 'START' });
    this.machine.send({ type: 'PUSH', chunk: v });
    this.machine.send({ type: 'COMPLETE' });
  }

  private readonly machine = createStreamingBufferMachine();

  get snapshot() {
    return this.machine.getSnapshot();
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
