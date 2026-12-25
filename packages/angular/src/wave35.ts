import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  computeProgressCircle,
  createDropZoneMachine,
  type DropZoneFileMeta,
  type ProgressCircleGeometry,
} from '@monok-ui/core';

@Component({
  selector: 'mk-drop-zone',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="region"
      [attr.aria-label]="ariaLabel"
      data-scope="drop-zone"
      data-part="root"
      [attr.data-dragging]="snapshot.isDragging ? 'true' : null"
      [attr.data-disabled]="snapshot.disabled ? 'true' : null"
      (dragenter)="onDragEnter($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <ng-content></ng-content>
    </div>
  `,
})
export class MkDropZoneComponent implements OnDestroy {
  @Input() ariaLabel = 'File drop zone';
  @Input() set accept(v: string[]) {
    this.machine.patchProps({ accept: v });
  }
  @Input() set maxFileSizeBytes(v: number | undefined) {
    this.machine.patchProps({ maxFileSizeBytes: v });
  }
  @Input() set multiple(v: boolean) {
    this.machine.patchProps({ multiple: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() dropAccepted = new EventEmitter<DropZoneFileMeta[]>();
  @Output() dropRejected = new EventEmitter<Array<{ file: DropZoneFileMeta; reason: string }>>();

  private readonly machine = createDropZoneMachine({
    onDropAccepted: (files) => this.dropAccepted.emit(files),
    onDropRejected: (rejected) => this.dropRejected.emit(rejected),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.machine.send({ type: 'DRAG_ENTER' });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.machine.send({ type: 'DRAG_LEAVE' });
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const files = Array.from(event.dataTransfer?.files ?? []).map((f) => ({
      name: f.name,
      type: f.type,
      size: f.size,
    }));
    this.machine.send({ type: 'DROP', files });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-progress-circle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      role="progressbar"
      [attr.aria-label]="ariaLabel"
      [attr.aria-valuemin]="geom.min"
      [attr.aria-valuemax]="geom.max"
      [attr.aria-valuenow]="geom.valueNow ?? null"
      data-scope="progress-circle"
      data-part="root"
      [attr.data-indeterminate]="geom.indeterminate ? 'true' : null"
      [attr.width]="sizePx"
      [attr.height]="sizePx"
      [attr.viewBox]="'0 0 ' + sizePx + ' ' + sizePx"
    >
      <circle data-part="track" [attr.cx]="geom.center" [attr.cy]="geom.center" [attr.r]="geom.radius" fill="none" [attr.stroke-width]="strokeWidthPx"></circle>
      <circle
        data-part="range"
        [attr.cx]="geom.center"
        [attr.cy]="geom.center"
        [attr.r]="geom.radius"
        fill="none"
        [attr.stroke-width]="strokeWidthPx"
        [attr.stroke-dasharray]="geom.circumference"
        [attr.stroke-dashoffset]="geom.strokeDashoffset"
        stroke-linecap="round"
        [attr.transform]="'rotate(-90 ' + geom.center + ' ' + geom.center + ')'"
      ></circle>
    </svg>
  `,
})
export class MkProgressCircleComponent {
  @Input() value: number | null = null;
  @Input() min = 0;
  @Input() max = 100;
  @Input() sizePx = 40;
  @Input() strokeWidthPx = 4;
  @Input() ariaLabel = 'Progress';

  get geom(): ProgressCircleGeometry {
    return computeProgressCircle({
      value: this.value,
      min: this.min,
      max: this.max,
      sizePx: this.sizePx,
      strokeWidthPx: this.strokeWidthPx,
    });
  }
}
