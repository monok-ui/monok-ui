import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createJsonTreeMachine,
  createSegmentGroupMachine,
  type SegmentGroupItem,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';

@Component({
  selector: 'mk-segment-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="radiogroup"
      data-scope="segment-group"
      data-part="root"
      [attr.dir]="snapshot.dir"
      (keydown)="onKeydown($event)"
    >
      @for (item of snapshot.items; track item.value) {
        <button
          type="button"
          role="radio"
          data-part="item"
          [attr.aria-checked]="snapshot.value === item.value"
          [disabled]="snapshot.disabled || !!item.disabled"
          (click)="select(item.value)"
        >
          {{ item.label }}
        </button>
      }
    </div>
  `,
})
export class MkSegmentGroupComponent implements OnDestroy {
  @Input() set items(v: SegmentGroupItem[]) {
    this.machine.patchProps({ items: v });
  }
  @Input() set dir(v: 'ltr' | 'rtl') {
    this.machine.patchProps({ dir: v });
  }
  @Output() valueChange = new EventEmitter<string>();

  private readonly machine = createSegmentGroupMachine({
    items: [],
    onValueChange: (val) => this.valueChange.emit(val),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  select(value: string): void {
    this.machine.send({ type: 'SELECT', value });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    const key = event.key;
    if (
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'Home' ||
      key === 'End'
    ) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-json-tree-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="tree" data-scope="json-tree" data-part="root">
      <div data-part="controls">
        <button type="button" (click)="expandAll()">Expand all</button>
        <button type="button" (click)="collapseAll()">Collapse all</button>
      </div>
      @for (node of snapshot.visibleNodes; track node.path) {
        <div role="treeitem" data-part="node" [style.padding-inline-start.px]="node.depth * 14 + 6">
          @if (node.expandable) {
            <button type="button" (click)="toggle(node.path)">{{ node.key }}</button>
          } @else {
            <span>{{ node.key }}</span>
          }
          <code>{{ node.summary }}</code>
        </div>
      }
    </div>
  `,
})
export class MkJsonTreeViewComponent implements OnDestroy {
  @Input() set data(v: unknown) {
    this.machine.patchProps({ data: v });
  }

  private readonly machine = createJsonTreeMachine({ data: {} });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggle(path: string): void {
    this.machine.send({ type: 'TOGGLE', path });
  }

  expandAll(): void {
    this.machine.send({ type: 'EXPAND_ALL' });
  }

  collapseAll(): void {
    this.machine.send({ type: 'COLLAPSE_ALL' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
