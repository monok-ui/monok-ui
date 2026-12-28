import { ChangeDetectionStrategy, Component, Input, type OnDestroy } from '@angular/core';
import { createJsonTreeMachine } from '@monok-ui/core';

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
