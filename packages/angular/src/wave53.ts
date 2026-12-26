import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createScrollSpyMachine, type ScrollSpySection } from '@monok-ui/core';

export interface AngularScrollSpyItem extends ScrollSpySection {
  label: string;
}

@Component({
  selector: 'mk-scroll-spy-nav',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav [attr.aria-label]="ariaLabel" data-scope="scroll-spy" data-part="root">
      @for (item of items; track item.id) {
        <a
          [href]="'#' + item.id"
          data-part="link"
          [attr.aria-current]="snapshot.activeId === item.id ? 'location' : null"
          (click)="select($event, item.id)"
        >
          {{ item.label }}
        </a>
      }
    </nav>
  `,
})
export class MkScrollSpyNavComponent implements OnDestroy {
  private _items: readonly AngularScrollSpyItem[] = [];
  @Input() ariaLabel = 'On this page';
  @Input() set items(value: readonly AngularScrollSpyItem[]) {
    this._items = value;
    this.machine.send({ type: 'SET_SECTIONS', sections: value });
  }
  get items(): readonly AngularScrollSpyItem[] {
    return this._items;
  }
  @Input() set scrollTop(value: number) {
    this.machine.send({ type: 'SCROLL', scrollTop: value });
  }
  @Output() sectionSelected = new EventEmitter<string>();

  private readonly machine = createScrollSpyMachine({ sections: [], offsetPx: 80 });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  select(event: Event, id: string): void {
    event.preventDefault();
    this.machine.send({ type: 'JUMP', id });
    this.sectionSelected.emit(id);
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-keyboard-inset-spacer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      aria-hidden="true"
      data-scope="keyboard-spacer"
      data-part="root"
      [attr.data-visible]="safeHeight > 0 ? 'true' : 'false'"
      [style.--mk-keyboard-inset]="safeHeight + 'px'"
      [style.--mk-keyboard-duration]="safeDuration + 'ms'"
    ></div>
  `,
})
export class MkKeyboardInsetSpacerComponent {
  @Input() heightPx = 0;
  @Input() animationDurationMs = 250;

  get safeHeight(): number {
    return Number.isFinite(this.heightPx) && this.heightPx > 0 ? this.heightPx : 0;
  }

  get safeDuration(): number {
    return Number.isFinite(this.animationDurationMs)
      ? Math.min(1000, Math.max(0, Math.round(this.animationDurationMs)))
      : 250;
  }
}
