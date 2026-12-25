import {
  Component,
  EventEmitter,
  Input,
  Output,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import {
  createCarouselMachine,
  createCountdownMachine,
  createTreeViewMachine,
  type CarouselEvent,
  type CarouselProps,
  type CarouselSnapshot,
  type CountdownEvent,
  type CountdownProps,
  type CountdownSnapshot,
  type TreeNodeSpec,
  type TreeViewEvent,
  type TreeViewProps,
  type TreeViewSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-countdown',
  standalone: true,
  template: `<span role="timer" data-scope="countdown" data-part="root">{{ bridge.snapshot().formatted }}</span>`,
})
export class MkCountDownComponent implements OnInit, OnChanges, OnDestroy {
  @Input() durationMs = 0;
  @Input() autoStart = true;
  @Input() showDays = false;
  @Input() showMilliseconds = false;
  @Output() finish = new EventEmitter<void>();

  private _bridge: MachineSignalBridge<CountdownSnapshot, CountdownEvent, CountdownProps> | null = null;

  private buildProps(): CountdownProps {
    return {
      durationMs: this.durationMs,
      autoStart: this.autoStart,
      showDays: this.showDays,
      showMilliseconds: this.showMilliseconds,
      onFinish: () => this.finish.emit(),
    };
  }

  get bridge(): MachineSignalBridge<CountdownSnapshot, CountdownEvent, CountdownProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createCountdownMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-price',
  standalone: true,
  template: `
    <span data-scope="price" data-part="root">
      <span data-scope="price" data-part="symbol">{{ currency }}</span>
      <span data-scope="price" data-part="integer">{{ formattedInteger }}</span>
      @if (formattedDecimal) {
        <span data-scope="price" data-part="decimal">.{{ formattedDecimal }}</span>
      }
    </span>
  `,
})
export class MkPriceComponent {
  @Input() value = 0;
  @Input() currency = '¥';
  @Input() decimals = 2;

  get formattedInteger(): string {
    const safe = Number.isFinite(this.value) ? Math.abs(this.value) : 0;
    const [intPart = '0'] = safe.toFixed(Math.max(0, this.decimals)).split('.');
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  get formattedDecimal(): string | undefined {
    const safe = Number.isFinite(this.value) ? Math.abs(this.value) : 0;
    return safe.toFixed(Math.max(0, this.decimals)).split('.')[1];
  }
}

@Component({
  selector: 'mk-notice-bar',
  standalone: true,
  template: `
    @if (!dismissed) {
      <div [attr.role]="tone === 'warning' ? 'alert' : 'status'" data-scope="notice-bar" data-part="root" [attr.data-tone]="tone">
        <span>{{ text }}</span>
        @if (closable) {
          <button type="button" aria-label="Dismiss notice" (click)="close()">×</button>
        }
      </div>
    }
  `,
})
export class MkNoticeBarComponent {
  @Input() text = '';
  @Input() tone: 'info' | 'warning' = 'info';
  @Input() closable = false;
  @Output() closed = new EventEmitter<void>();
  dismissed = false;

  close(): void {
    this.dismissed = true;
    this.closed.emit();
  }
}

@Component({
  selector: 'mk-result',
  standalone: true,
  template: `
    <section role="status" data-scope="result" data-part="root" [attr.data-status]="status">
      <h3>{{ title }}</h3>
      @if (description) {
        <p>{{ description }}</p>
      }
      <ng-content></ng-content>
    </section>
  `,
})
export class MkResultComponent {
  @Input() status: 'success' | 'error' | 'info' | 'empty' = 'info';
  @Input() title = '';
  @Input() description?: string;
}

@Component({
  selector: 'mk-carousel',
  standalone: true,
  template: `
    <div role="region" aria-roledescription="carousel" data-scope="carousel" data-part="root">
      <button type="button" [disabled]="!bridge.snapshot().canPrev" (click)="bridge.send({ type: 'PREV' })">‹</button>
      <span data-part="index">{{ bridge.snapshot().index + 1 }} / {{ bridge.snapshot().count }}</span>
      <button type="button" [disabled]="!bridge.snapshot().canNext" (click)="bridge.send({ type: 'NEXT' })">›</button>
    </div>
  `,
})
export class MkCarouselComponent implements OnInit, OnChanges, OnDestroy {
  @Input() count = 0;
  @Input() loop = true;
  @Output() indexChange = new EventEmitter<number>();

  private _bridge: MachineSignalBridge<CarouselSnapshot, CarouselEvent, CarouselProps> | null = null;

  private buildProps(): CarouselProps {
    return {
      count: this.count,
      loop: this.loop,
      onIndexChange: (idx) => this.indexChange.emit(idx),
    };
  }

  get bridge(): MachineSignalBridge<CarouselSnapshot, CarouselEvent, CarouselProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createCarouselMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-tree-view',
  standalone: true,
  template: `
    <ul role="tree" data-scope="tree-view" data-part="root">
      @for (node of bridge.snapshot().visibleNodes; track node.id) {
        <li role="treeitem" [attr.aria-level]="node.depth + 1" [attr.aria-expanded]="node.hasChildren ? node.expanded : null">
          <button type="button" (click)="onNodeClick(node.id, node.hasChildren)">{{ node.label }}</button>
        </li>
      }
    </ul>
  `,
})
export class MkTreeViewComponent implements OnInit, OnChanges, OnDestroy {
  @Input() nodes: TreeNodeSpec[] = [];
  @Input() defaultExpandedIds: string[] = [];
  @Output() selected = new EventEmitter<string>();

  private _bridge: MachineSignalBridge<TreeViewSnapshot, TreeViewEvent, TreeViewProps> | null = null;

  private buildProps(): TreeViewProps {
    return {
      nodes: this.nodes,
      defaultExpandedIds: this.defaultExpandedIds,
      onSelect: (id) => this.selected.emit(id),
    };
  }

  get bridge(): MachineSignalBridge<TreeViewSnapshot, TreeViewEvent, TreeViewProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createTreeViewMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  onNodeClick(id: string, hasChildren: boolean): void {
    if (hasChildren) this.bridge.send({ type: 'TOGGLE', id });
    this.bridge.send({ type: 'SELECT', id });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-tag',
  standalone: true,
  template: `
    <span data-scope="tag" data-part="root">
      <ng-content></ng-content>
      @if (removable) {
        <button type="button" aria-label="Remove tag" (click)="removed.emit()">×</button>
      }
    </span>
  `,
})
export class MkTagComponent {
  @Input() removable = false;
  @Output() removed = new EventEmitter<void>();
}

@Component({
  selector: 'mk-banner',
  standalone: true,
  template: `<div role="region" data-scope="banner" data-part="root">{{ title }}</div>`,
})
export class MkBannerComponent {
  @Input() title = '';
}
